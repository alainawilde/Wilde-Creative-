import fs from "node:fs";
import path from "node:path";
const dest="dist";
fs.rmSync(dest,{recursive:true,force:true});fs.mkdirSync(dest,{recursive:true});
function copy(src,dst){if(!fs.existsSync(src))return;fs.mkdirSync(dst,{recursive:true});for(const e of fs.readdirSync(src,{withFileTypes:true})){let a=path.join(src,e.name),b=path.join(dst,e.name);if(e.isDirectory())copy(a,b);else fs.copyFileSync(a,b)}}
copy("public",dest);
const esc=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function parse(t){
  const match=t.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if(!match)return{body:t};
  const meta={};
  const lines=match[1].split(/\r?\n/);
  function scalar(raw){
    let v=raw.trim();
    if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'"))){
      const q=v[0];v=v.slice(1,-1);
      if(q==="'")v=v.replace(/''/g,"'");
      else{try{return JSON.parse('"'+v+'"')}catch{}}
    }
    return v;
  }
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    const m=line.match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
    if(!m)continue;
    const key=m[1],value=(m[2]||"").trim();
    if(/^[>|][+-]?(?:\d+)?$/.test(value)){
      const block=[];
      while(i+1<lines.length&&(lines[i+1].trim()===""||/^[ \t]/.test(lines[i+1]))){
        block.push(lines[++i]);
      }
      const filled=block.filter(v=>v.trim());
      const indent=filled.length?Math.min(...filled.map(v=>v.match(/^\s*/)[0].length)):0;
      const normalized=block.map(v=>v.slice(indent));
      if(value[0]===">"){
        const paragraphs=[];
        let current=[];
        for(const row of normalized){
          if(row.trim()===""){if(current.length){paragraphs.push(current.join(" "));current=[]}}
          else current.push(row.trim());
        }
        if(current.length)paragraphs.push(current.join(" "));
        meta[key]=paragraphs.join("\n\n");
      }else meta[key]=normalized.join("\n").trimEnd();
    }else meta[key]=scalar(value);
  }
  return{...meta,body:t.slice(match[0].length)};
}
function md(s){let out="",p=[],list=[];const inline=t=>esc(t).replace(/!\[([^\]]*)\]\((https?:\/\/[^ )]+|\/uploads\/[^ )]+)\)/g,(_,alt,url)=>'<img src="'+url+'" alt="'+alt+'" loading="lazy">').replace(/\[([^\]]+)\]\((https?:\/\/[^ )]+|\/[^ )]+)\)/g,(_,label,url)=>'<a href="'+url+'">'+label+'</a>').replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>");const flush=()=>{if(p.length){out+="<p>"+inline(p.join(" "))+"</p>";p=[]}if(list.length){out+="<ul>"+list.map(v=>"<li>"+inline(v)+"</li>").join("")+"</ul>";list=[]}};for(const line of s.split(/\r?\n/)){let t=line.trim();if(!t){flush();continue}if(/^#{1,4} /.test(t)){flush();let n=t.match(/^#+/)[0].length;out+="<h"+n+">"+inline(t.slice(n+1))+"</h"+n+">"}else if(/^[-*] /.test(t)){if(p.length)flush();list.push(t.slice(2))}else{if(list.length)flush();p.push(t)}}flush();return out}
const posts=fs.readdirSync("content/posts").filter(f=>f.endsWith(".md")).map(f=>({...parse(fs.readFileSync("content/posts/"+f,"utf8")),slug:f.slice(0,-3)})).filter(p=>p.title&&p.published!=="false").sort((a,b)=>(b.date||"").localeCompare(a.date||""));
const pic={hero:"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1500&q=85",home:"https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1100&q=85",story:"https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1100&q=85",create:"https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1100&q=85"};
const photo=p=>p.cover||pic[(p.category||"").includes("Home")?"home":(p.category||"").includes("Creativity")?"create":"story"];
const header='<header><div class="nav-inner"><a class="logo logo-image" href="/" aria-label="Wilde Creative home"><img src="/uploads/wilde-creative-logo.webp" alt="Wilde Creative" onload="this.nextElementSibling.hidden=true" onerror="this.hidden=true"><span class="logo-fallback">Wilde <em>Creative</em> ✳</span></a><button class="menu-toggle" aria-expanded="false" aria-controls="nav">Menu ☰</button><nav id="nav"><a href="/blog/">The Journal</a><a href="/blog/?category=Home%20%26%20DIY">Home & DIY</a><a href="/about/">My Story</a><a href="/faq/">FAQs</a><a class="hello" href="/contact/">Say hello ↗</a></nav></div></header>';
const footer='<footer><div class="foot-top"><div><a class="logo logo-image" href="/" aria-label="Wilde Creative home"><img src="/uploads/wilde-creative-logo.webp" alt="Wilde Creative" onload="this.nextElementSibling.hidden=true" onerror="this.hidden=true"><span class="logo-fallback">Wilde <em>Creative</em> ✳</span></a><p>Making room for a beautifully imperfect life.</p></div><div class="foot-links"><a href="/blog/">Journal</a><a href="/about/">My Story</a><a href="/faq/">FAQs</a><a href="/contact/">Connect</a></div></div><div class="foot-bottom"><span>© Wilde Creative</span><span>Thoughtfully made & lived in.</span></div></footer>';
const shell=(title,description,body)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="'+esc(description)+'"><title>'+esc(title)+' · Wilde Creative</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&display=swap" rel="stylesheet"><link rel="stylesheet" href="/style.css"></head><body>'+header+'<main>'+body+'</main>'+footer+'<script src="/site.js" defer></script></body></html>';
function write(file,html){let target=path.join(dest,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html)}
const card=p=>'<a class="post-card" href="/blog/'+encodeURIComponent(p.slug)+'/"><div class="post-photo"><img src="'+esc(photo(p))+'" alt="'+esc(p.title)+'" loading="lazy"></div><span class="eyebrow">'+esc(p.category||"Lifestyle")+' · '+esc(p.date||"")+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.excerpt||"Read the story")+'</p><span class="read">Read the story ↗</span></a>';
const homepage=JSON.parse(fs.readFileSync("content/homepage.json","utf8"));
const h=(name,fallback="")=>esc(homepage[name]||fallback);
const hImage=(name,fallback)=>esc(homepage[name]||fallback);
const heroBanner=homepage.heroImage?'<section class="hero-banner"><a href="/blog/" aria-label="Explore the Wilde Creative blog"><img src="'+hImage("heroImage",pic.hero)+'" alt="A little wild. A lot of heart. Motherhood, creativity, home projects, and finding beauty in life’s messy moments. Explore the blog." fetchpriority="high"></a></section>':'<section class="hero"><div class="hero-copy"><p class="eyebrow">'+h("heroEyebrow")+'</p><h1>'+h("heroLine1")+'<br>'+h("heroLine2")+'<br><em>'+h("heroEmphasis")+'</em></h1><p>'+h("heroDescription")+'</p><a class="button" href="/blog/">Explore the journal ↗</a><p class="hero-small">✳ &nbsp; real life. good stories. creative living.</p></div><div class="hero-photo"><img src="'+pic.hero+'" alt="Cozy home interior"><div class="stamp">made with<br><em>heart</em> ✳</div></div></section>';
const home=heroBanner+'<div class="ribbon">HOME & DESIGN <b>✳</b> MOTHERHOOD <b>✳</b> CREATIVE LIVING <b>✳</b> REAL STORIES</div><section class="intro"><div class="intro-photo"><img src="'+hImage("aboutImage",pic.story)+'" alt="A glimpse behind Wilde Creative"><span>Come as you are ♡</span></div><div><p class="eyebrow">'+h("aboutEyebrow")+'</p><h2>'+h("aboutTitle")+'</h2><p>'+h("aboutParagraph1")+'</p><p>'+h("aboutParagraph2")+'</p><a class="text-link" href="/about/">Read my story ↗</a></div></section><section class="manifesto"><span class="eyebrow">THE HEART BEHIND IT ALL</span><blockquote>“'+h("quote")+'”</blockquote><span class="manifesto-spark">✳</span></section><section class="topics"><div class="section-heading"><div><p class="eyebrow">FIND YOUR KIND OF INSPIRATION</p><h2>'+h("topicsHeading")+'</h2></div><p>'+h("topicsDescription")+'</p></div><div class="topic-grid"><a href="/blog/?category=Home%20%26%20DIY"><span>01 / CREATE A SPACE</span><img src="'+hImage("diyImage",pic.home)+'" alt="DIY and Home"><strong>Home & DIY ↗</strong></a><a href="/blog/?category=Motherhood"><span>02 / LOVE LOUDLY</span><img src="'+hImage("motherhoodImage",pic.story)+'" alt="Motherhood and life"><strong>Motherhood + Life ↗</strong></a><a href="/blog/?category=Personal%20Stories"><span>03 / TELL THE STORY</span><img src="'+hImage("storiesImage",pic.create)+'" alt="Personal stories"><strong>All the In-Between ↗</strong></a></div></section><section class="journal"><div class="section-heading"><div><p class="eyebrow">WORDS FROM THE HEART</p><h2>Latest from <em>Wilde Creative.</em></h2></div><a class="text-link" href="/blog/">View all posts ↗</a></div><div class="posts">'+posts.slice(0,3).map(card).join("")+'</div></section><section class="closing closing-banner"><div class="closing-art" role="img" aria-label="Let’s Stay Connected. Get new blog posts, home project ideas, and creative inspiration delivered to your inbox."></div><div class="closing-mobile-copy"><h2>'+h("closingTitle")+'</h2><p>'+h("closingDescription")+'</p></div><div class="closing-action"><a class="button" href="/contact/">Say hello ↗</a></div></section>';
write("index.html",shell("Home","Wilde Creative: DIY home projects, motherhood, lifestyle and stories.",home));
const cats=["All","Home & DIY","Motherhood","Lifestyle","Creativity","Personal Stories"];
write("blog/index.html",shell("The Journal","Stories from Wilde Creative",'<section class="page-title"><p class="eyebrow">WILDE CREATIVE / THE JOURNAL</p><h1>Stories for a life <em>well lived.</em></h1><p>A little creativity, a little real life, and a whole lot of heart.</p></section><section class="journal"><div class="filters">'+cats.map(c=>'<button data-filter="'+esc(c)+'">'+esc(c)+'</button>').join("")+'</div><div class="posts">'+posts.map(p=>'<div data-category="'+esc(p.category||"Lifestyle")+'">'+card(p)+'</div>').join("")+'</div><p id="empty" hidden>No stories here yet. Come back soon.</p></section>'));
for(const p of posts)write("blog/"+p.slug+"/index.html",shell(p.title,p.excerpt||p.title,'<article class="article"><div class="article-title"><a href="/blog/">← Back to the journal</a><p class="eyebrow">'+esc(p.category)+' · '+esc(p.date)+'</p><h1>'+esc(p.title)+'</h1><p>'+esc(p.excerpt||"")+'</p></div>'+(p.cover?'<img class="cover" src="'+esc(p.cover)+'" alt="'+esc(p.title)+'">':"")+'<div class="article-body">'+md(p.body)+'</div><p class="article-signoff">✳<br>Thanks for being here.</p></article>'));
write("about/index.html",shell("My Story","Meet Alaina at Wilde Creative",'<section class="page-title"><p class="eyebrow">A LITTLE MORE ABOUT ME</p><h1>Beautifully imperfect.<br><em>Always creating.</em></h1><p>Welcome to my corner of the internet. I’m glad you found your way here.</p></section><section class="intro"><div class="intro-photo"><img src="'+hImage("aboutImage",pic.story)+'" alt="Alaina, the creator of Wilde Creative"></div><div><p class="eyebrow">HI, I’M ALAINA</p><h2>Here’s to doing<br>life <em>our way.</em></h2><p>I’m a mother, a DIY enthusiast, a creative thinker, and a work in progress. I love making spaces feel like home and finding beauty in the stories behind them.</p><p>When I walk into someone’s house, I don’t want to know where they shop. I want to know <em>them.</em> Our homes—and our lives—should tell our own stories.</p><p>Wilde Creative brings together the things I love: home projects, family, creativity, everyday moments, and the lessons we find in both joy and grief.</p><a class="text-link" href="/blog/">Come read along ↗</a></div></section>'));
write("contact/index.html",shell("Say Hello","Connect with Wilde Creative",'<section class="page-title"><p class="eyebrow">LET’S STAY CONNECTED</p><h1>Good conversations<br>start with <em>hello.</em></h1><p>Have a question, a DIY idea, or a story to share? I’d love to hear from you.</p></section><section class="contact"><p class="star">✳</p><h2>There’s room for you <em>here.</em></h2><p>This is a place for sharing ideas and connecting over all the things that make life meaningful. Contact details and newsletter signup will be added when you’re ready.</p><a class="text-link" href="/blog/">Read the journal ↗</a></section>'));
const faqs=fs.readdirSync("content/faqs").filter(f=>f.endsWith(".md")).map(f=>parse(fs.readFileSync("content/faqs/"+f,"utf8"))).filter(f=>f.title).sort((a,b)=>Number(a.order||0)-Number(b.order||0));
const faqItems=faqs.map((f,i)=>'<details class="faq-item"'+(i===0?' open':'')+'><summary><span class="faq-number">'+String(i+1).padStart(2,"0")+'</span><span class="faq-question">'+esc(f.title)+'</span><span class="faq-symbol" aria-hidden="true"></span></summary><div class="faq-answer">'+md(f.body)+'</div></details>').join("");
const faqPage='<section class="faq-hero"><p class="eyebrow">WILDE CREATIVE / GOOD QUESTIONS</p><h1>Curious minds,<br><em>creative lives.</em></h1><p>From finding your style to making room for creativity in a wonderfully busy life, here are a few things you might be wondering about.</p></section><section class="faq-section"><div class="faq-heading"><p class="eyebrow">A LITTLE MORE ABOUT WILDE CREATIVE</p><h2>Frequently asked <em>questions.</em></h2><p>Honest answers, practical ideas, and a reminder that you can figure things out as you go.</p></div><div class="faq-list">'+faqItems+'</div></section><section class="faq-cta"><p class="eyebrow">STILL CURIOUS?</p><h2>Come for the ideas.<br><em>Stay for the stories.</em></h2><a class="button" href="/blog/">Explore the journal ↗</a></section>';
write("faq/index.html",shell("Frequently Asked Questions","Answers about Wilde Creative, DIY projects, motherhood, creativity, and creating a life that feels like your own.",faqPage));
write("404.html",shell("Page Not Found","This page was not found.",'<section class="page-title"><h1>Oops, got a little <em>wilde.</em></h1><p>That page doesn’t exist.</p><a class="button" href="/">Back home ↗</a></section>'));
console.log("Built "+posts.length+" articles");
