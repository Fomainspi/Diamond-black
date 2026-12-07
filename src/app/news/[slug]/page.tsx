import {notFound} from "next/navigation";
import Link from "next/link";
import {getPrismaClient} from "@/lib/prisma";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const item=await getPrismaClient().contentEntry.findFirst({where:{slug,type:"ARTICLE",status:"PUBLISHED"}});return item?{title:item.title,description:item.excerpt??"News and insights from Diamond Black Corporation.",openGraph:{type:"article",title:item.title,description:item.excerpt??undefined,images:item.coverImage?[item.coverImage]:[]}}:{};}
export default async function Article({params}:{params:Promise<{slug:string}>}){const {slug}=await params,item=await getPrismaClient().contentEntry.findFirst({where:{slug,type:"ARTICLE",status:"PUBLISHED"}});if(!item)notFound();return <><SiteHeader/><main><section className="page-hero"><div className="container"><span className="eyebrow">Diamond Black · {item.publishedAt?.toLocaleDateString()}</span><h1>{item.title}</h1>{item.excerpt&&<p className="lead">{item.excerpt}</p>}</div></section><article className="section"><div className="container" style={{maxWidth:820}}>{item.coverImage&&<img src={item.coverImage} alt={item.title} style={{width:"100%",marginBottom:30}}/>}<div style={{whiteSpace:"pre-wrap",lineHeight:1.9}}>{item.body}</div><p><Link className="text-link" href="/news">← All news</Link></p></div></article></main><SiteFooter/></>;}
