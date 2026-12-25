export default function Loading(){
 return <div className="route-loader" role="status" aria-label="Loading page">
 <div className="loader-field" aria-hidden="true">
 <svg viewBox="0 0 120 120" fill="none"><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="44"/><circle cx="60" cy="60" r="34"/></svg>
 <img src="/brand/mokchya-mark.svg" alt="" width="54" height="22"/>
 </div>
 <span>Loading</span>
 </div>
}
