const DISCORD_API = "https://discord.com/api/v10";
const GUILD_ID = "1452952905903509537";
exports.handler = async function () {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) return { statusCode:503, headers:{"Content-Type":"application/json","Cache-Control":"no-store"}, body:JSON.stringify({error:"Discord bot token is not configured on Netlify."}) };
  const headers={Authorization:`Bot ${token}`,"User-Agent":"SIXTHREAT-Website/1.0"};
  try {
    const [mr,rr]=await Promise.all([fetch(`${DISCORD_API}/guilds/${GUILD_ID}/members?limit=1000`,{headers}),fetch(`${DISCORD_API}/guilds/${GUILD_ID}/roles`,{headers})]);
    if(!mr.ok) throw new Error(`Discord members API returned ${mr.status}`); if(!rr.ok) throw new Error(`Discord roles API returned ${rr.status}`);
    const [members,roles]=await Promise.all([mr.json(),rr.json()]); const roleMap=new Map(roles.map(r=>[r.id,r]));
    const visible=members.filter(m=>m.user&&!m.user.bot).map(m=>{
      const u=m.user; const memberRoles=(m.roles||[]).map(id=>roleMap.get(id)).filter(Boolean).sort((a,b)=>b.position-a.position); const top=memberRoles.find(r=>r.name!=="@everyone");
      const ext=u.avatar&&u.avatar.startsWith("a_")?"gif":"png"; const avatarUrl=u.avatar?`https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=256`:`https://cdn.discordapp.com/embed/avatars/${Number((BigInt(u.id)>>22n)%6n)}.png`;
      return {id:u.id,username:u.username,displayName:u.global_name||u.username,avatarUrl,role:top?top.name.toUpperCase():"MEMBER"};
    }).sort((a,b)=>a.displayName.localeCompare(b.displayName));
    return {statusCode:200,headers:{"Content-Type":"application/json","Cache-Control":"public, max-age=60, s-maxage=60"},body:JSON.stringify({members:visible,updatedAt:new Date().toISOString()})};
  } catch(e) { console.error("SIXTHREAT Discord sync error:",e); return {statusCode:502,headers:{"Content-Type":"application/json","Cache-Control":"no-store"},body:JSON.stringify({error:"Unable to load Discord members. Check bot access and Server Members Intent."})}; }
};
