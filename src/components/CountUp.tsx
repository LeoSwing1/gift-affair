/** Render the final value immediately; avoid per-frame React updates. */
export default function CountUp({value, decimals=0, prefix="", suffix="", separator=true}: {value:number; decimals?:number; duration?:number; prefix?:string; suffix?:string; separator?:boolean}) {
 const formatted=separator?value.toLocaleString("en-IN",{minimumFractionDigits:decimals,maximumFractionDigits:decimals}):value.toFixed(decimals);
 return <span className="countup">{prefix}{formatted}{suffix}</span>;
}
