import {readFile, mkdir, writeFile, rename} from 'node:fs/promises';
import {dateKey, timeline, shares} from './metrics.mjs';
const token=process.env.GITHUB_TOKEN;
if(!token){
  console.log('No GITHUB_TOKEN. Keeping any previous data. The local build uses labeled samples if no data exists.');
  process.exit(0);
}
const dir=new URL('./data/',import.meta.url);
const {username}=JSON.parse(await readFile(new URL('./config.json',import.meta.url)));
const now=Date.now(), from=dateKey(now-364*86400000)+'T00:00:00Z';
const query=`query Profile($login:String!, $after:String, $from:DateTime!, $to:DateTime!, $first:Boolean!){
  user(login:$login) {
    login
    followers @include(if:$first) { totalCount }
    contributionsCollection(from:$from,to:$to) @include(if:$first) {
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar {weeks {contributionDays {date contributionCount}}}
    }
    repositories(first:50,after:$after,ownerAffiliations:[OWNER],privacy:PUBLIC,isFork:false) {
      totalCount pageInfo {hasNextPage endCursor}
      nodes {stargazerCount languages(first:50,orderBy:{field:SIZE,direction:DESC}) {edges {size node {name}}}}
    }
  }
}`;
let after=null, first=true, stats, calendar, followers, stars=0, count=0;
const sizes=Object.create(null);
do {
  const response=await fetch('https://api.github.com/graphql',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'Profile-cards'},
    body:JSON.stringify({query,variables:{login:username,after,from,to:new Date(now).toISOString(),first}})
  });
  if(!response.ok) throw Error('GitHub API status '+response.status);
  const {data,errors}=await response.json();
  if(errors?.length || data?.user?.login?.toLowerCase()!==username.toLowerCase()) throw Error('GitHub could not return a complete profile.');
  const u=data.user, repos=u.repositories;
  if(first){
    const col=u.contributionsCollection;
    followers=u.followers.totalCount;
    stats=[col.totalCommitContributions,col.totalPullRequestContributions,col.totalIssueContributions];
    const days=col.contributionCalendar.weeks.flatMap(w=>w.contributionDays).filter(d=>d.date>=from.slice(0,10)&&d.date<=dateKey(now)).map(d=>({date:d.date,count:d.contributionCount}));
    calendar=timeline(days);
    if(days.length!==365) throw Error('Incomplete calendar; keeping last good snapshot.');
  }
  for(const repo of repos.nodes) {
    stars+=repo.stargazerCount;
    for(const edge of repo.languages?.edges??[]) sizes[edge.node.name]=(sizes[edge.node.name]||0)+edge.size;
    count++;
  }
  first=false;
  const next=repos.pageInfo;
  if(!next.hasNextPage)break;
  if(!next.endCursor || next.endCursor===after)throw Error('Invalid repository cursor');
  after=next.endCursor;
}while(true);
stats.push(stars,count);
if(!stats.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid counts');
const result={username,stats,calendar,followers,languages:shares(sizes)};
await mkdir(dir,{recursive:true});
await writeFile(new URL('github.tmp',dir),JSON.stringify(result));
await rename(new URL('github.tmp',dir),new URL('github.json',dir));
console.log('Public profile snapshot saved.');
