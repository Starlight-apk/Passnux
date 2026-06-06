import{b as G,o as J}from"./props.DcPd6aVB.js";import{i as at}from"./lifecycle.CWOhhk-9.js";import{M as rt,m as et,B as it,R as ot,ak as nt,bs as st,G as lt,J as ct,K as pt,aN as mt,b2 as ut,aX as z,bx as H,b1 as Q,bm as U,b0 as dt,a2 as E,as as n,bj as N,b6 as P,W as A,a_ as Z,bc as V,aq as F,ae as I,aV as ft,a4 as W,an as gt,ao as L,$ as bt,aW as vt,bq as ht,af as yt}from"./utils.BjSIX0Fw.js";import{a as xt,s as wt}from"./render.BiaYdoi2.js";import{i as C}from"./if.Dof82Aby.js";import{I as Y}from"./Icon.CwXtXyn6.js";import"./config.RukPqXid.js";import{m as d}from"./musicPlayerStore.uh84hqGB.js";import{a as _t,d as kt,c as St,S as Tt,b as Et}from"./SidebarTrackInfo.Bwe5fAyu.js";import"./translation.YCugZKV6.js";const Pt=()=>performance.now(),M={tick:r=>requestAnimationFrame(r),now:()=>Pt(),tasks:new Set};function tt(){const r=M.now();M.tasks.forEach(t=>{t.c(r)||(M.tasks.delete(t),t.f())}),M.tasks.size!==0&&M.tick(tt)}function Mt(r){let t;return M.tasks.size===0&&M.tick(tt),{promise:new Promise(a=>{M.tasks.add(t={c:r,f:a})}),abort(){M.tasks.delete(t)}}}function $(r,t){H(()=>{r.dispatchEvent(new CustomEvent(t))})}function It(r){if(r==="float")return"cssFloat";if(r==="offset")return"cssOffset";if(r.startsWith("--"))return r;const t=r.split("-");return t.length===1?t[0]:t[0]+t.slice(1).map(a=>a[0].toUpperCase()+a.slice(1)).join("")}function q(r){const t={},a=r.split(";");for(const o of a){const[c,m]=o.split(":");if(!c||m===void 0)break;const w=It(c.trim());t[w]=m.trim()}return t}const Nt=r=>r;function B(r,t,a,o){var c=(r&ct)!==0,m=(r&pt)!==0,w=c&&m,u=(r&lt)!==0,S=w?"both":c?"in":"out",_,e=t.inert,s=t.style.overflow,f,h;function y(){return H(()=>_??=a()(t,o?.()??{},{direction:S}))}var g={is_global:u,in(){if(t.inert=e,!c){h?.abort(),h?.reset?.();return}m||f?.abort(),f=X(t,y(),h,1,()=>{$(t,"introstart")},()=>{$(t,"introend"),f?.abort(),f=_=void 0,t.style.overflow=s})},out(v){if(!m){v?.(),_=void 0;return}t.inert=!0,h=X(t,y(),f,0,()=>{$(t,"outrostart")},()=>{$(t,"outroend"),v?.()})},stop:()=>{f?.abort(),h?.abort()}},i=rt;if((i.nodes.t??=[]).push(g),c&&xt){var p=u;if(!p){for(var l=i.parent;l&&(l.f&et)!==0;)for(;(l=l.parent)&&(l.f&it)===0;);p=!l||(l.f&ot)!==0}p&&nt(()=>{st(()=>g.in())})}}function X(r,t,a,o,c,m){var w=o===1;if(mt(t)){var u,S=!1;return ut(()=>{if(!S){var p=t({direction:w?"in":"out"});u=X(r,p,a,o,c,m)}}),{abort:()=>{S=!0,u?.abort()},deactivate:()=>u.deactivate(),reset:()=>u.reset(),t:()=>u.t()}}if(a?.deactivate(),!t?.duration&&!t?.delay)return c(),m(),{abort:z,deactivate:z,reset:z,t:()=>o};const{delay:_=0,css:e,tick:s,easing:f=Nt}=t;var h=[];if(w&&a===void 0&&(s&&s(0,1),e)){var y=q(e(0,1));h.push(y,y)}var g=()=>1-o,i=r.animate(h,{duration:_,fill:"forwards"});return i.onfinish=()=>{i.cancel(),c();var p=a?.t()??1-o;a?.abort();var l=o-p,v=t.duration*Math.abs(l),k=[];if(v>0){var b=!1;if(e)for(var x=Math.ceil(v/16.666666666666668),T=0;T<=x;T+=1){var O=p+l*f(T/x),D=q(e(O,1-O));k.push(D),b||=D.overflow==="hidden"}b&&(r.style.overflow="hidden"),g=()=>{var R=i.currentTime;return p+l*f(R/v)},s&&Mt(()=>{if(i.playState!=="running")return!1;var R=g();return s(R,1-R),!0})}i=r.animate(k,{duration:v,fill:"forwards"}),i.onfinish=()=>{g=()=>o,s?.(o,1-o),m()}},{abort:()=>{i&&(i.cancel(),i.effect=null,i.onfinish=z)},deactivate:()=>{m=z},reset:()=>{o===0&&s?.(1,0)},t:()=>g()}}function K(r){const t=r-1;return t*t*t+1}function At(r){const t=r-1;return t*t*t+1}function j(r){const t=typeof r=="string"&&r.match(/^\s*(-?[\d.]+)([^\s]*)\s*$/);return t?[parseFloat(t[1]),t[2]||"px"]:[r,"px"]}function zt(r,{delay:t=0,duration:a=400,easing:o=At,x:c=0,y:m=0,opacity:w=0}={}){const u=getComputedStyle(r),S=+u.opacity,_=u.transform==="none"?"":u.transform,e=S*(1-w),[s,f]=j(c),[h,y]=j(m);return{delay:t,duration:a,easing:o,css:(g,i)=>`
			transform: ${_} translate(${(1-g)*s}${f}, ${(1-g)*h}${y});
			opacity: ${S-e*i}`}}var Ot=F('<div class="fab-music-panel card-base shadow-xl rounded-2xl p-4 w-[20rem] max-w-[80vw] ct-panel svelte-1lty5dg"><div class="fab-music-header svelte-1lty5dg"><!> <!></div> <!> <!> <!></div>');function Rt(r,t){Q(t,!0);let a=U(dt(d.getState())),o=U(!1);function c(b){const x=b;x.detail&&V(a,x.detail,!0)}G(()=>{window.addEventListener("music-sidebar:state",c)}),J(()=>{typeof window<"u"&&window.removeEventListener("music-sidebar:state",c)});function m(){d.toggle()}function w(){d.prev()}function u(){d.next()}function S(){d.toggleMode()}function _(){V(o,!n(o))}function e(b){d.playIndex(b)}function s(b){d.seek(b)}function f(){d.toggleMute()}function h(b){d.setVolume(b)}var y=Ot(),g=E(y),i=E(g);_t(i,{get currentSong(){return n(a).currentSong},get isPlaying(){return n(a).isPlaying},get isLoading(){return n(a).isLoading}});var p=N(i,2);kt(p,{get currentSong(){return n(a).currentSong},get currentTime(){return n(a).currentTime},get duration(){return n(a).duration},get volume(){return n(a).volume},get isMuted(){return n(a).isMuted},onToggleMute:f,onSetVolume:h}),P(g);var l=N(g,2);St(l,{get currentTime(){return n(a).currentTime},get duration(){return n(a).duration},onSeek:s});var v=N(l,2);Tt(v,{get isPlaying(){return n(a).isPlaying},get isShuffled(){return n(a).isShuffled},get repeatMode(){return n(a).isRepeating},onToggleMode:S,onPrev:w,onNext:u,onTogglePlay:m,onTogglePlaylist:_});var k=N(v,2);Et(k,{get playlist(){return n(a).playlist},get currentIndex(){return n(a).currentIndex},get isPlaying(){return n(a).isPlaying},get show(){return n(o)},onClose:_,onPlaySong:e}),P(y),A(r,y),Z()}I(["click","keydown"]);I(["click"]);I(["click","keydown"]);I(["click"]);I(["pointerdown","keydown"]);I(["click"]);I(["click","keydown"]);I(["click"]);var Ct=F('<div class="fixed bottom-20 right-4 z-[60] max-w-sm"><div class="bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-up"><!> <span class="text-sm flex-1"> </span> <button class="text-white/80 hover:text-white transition-colors"><!></button></div></div>'),$t=F('<div class="music-player-fab-anchor fixed z-[55]"><div class="music-player-fab-shell"><div><!></div></div></div>'),Ft=F(`<!> <!> <style>.music-player-fab-anchor {
			right: var(--fab-group-right, 1.5rem);
			bottom: calc(
				var(--fab-group-bottom, 10rem) +
					(
						var(--fab-button-size, 3rem) *
							var(--fab-visible-count, 1)
					) +
					(
						var(--fab-group-gap, 0.5rem) *
							(var(--fab-visible-count, 1) - 1)
					)
			);
			width: 0;
			height: 0;
			pointer-events: none;
		}

		.music-player-fab-shell {
			position: absolute;
			right: 0;
			bottom: 0.75rem;
			transform-origin: bottom right;
			pointer-events: auto;
			will-change: transform, opacity;
		}

		.orb-player-container {
			position: absolute;
			bottom: 0;
			right: 0;
		}

		.orb-enter {
			animation: orbElasticIn 460ms cubic-bezier(0.22, 1.25, 0.36, 1)
				forwards;
		}

		.orb-leave {
			animation: orbElasticOut 360ms cubic-bezier(0.4, 0, 1, 1) forwards;
		}

		@keyframes orbElasticIn {
			0% {
				opacity: 0;
				transform: translateX(0) scale(0.55);
			}
			70% {
				opacity: 1;
				transform: translateX(0) scale(1.12);
			}
			100% {
				opacity: 1;
				transform: translateX(0) scale(1);
			}
		}

		@keyframes orbElasticOut {
			0% {
				opacity: 1;
				transform: translateX(0) scale(1);
			}
			100% {
				opacity: 0;
				transform: translateX(0) scale(0.6);
			}
		}

		.music-player.hidden-mode {
			width: 3rem;
			height: 3rem;
		}

		.music-player {
			width: 20rem;
			max-width: 20rem;
			min-width: 20rem;
			user-select: none;
		}

		:global(.mini-player) {
			position: absolute;
			bottom: 0;
			right: 0;
		}

		:global(.expanded-player) {
			position: absolute;
			bottom: 0;
			right: 0;
		}

		:global(.orb-player) {
			position: relative;
			backdrop-filter: blur(10px);
			-webkit-backdrop-filter: blur(10px);
		}

		:global(.orb-player::before) {
			content: "";
			position: absolute;
			inset: -0.125rem;
			background: linear-gradient(
				45deg,
				var(--primary),
				transparent,
				var(--primary)
			);
			border-radius: 50%;
			z-index: -1;
			opacity: 0;
			transition: opacity 0.3s ease;
		}

		:global(.orb-player:hover::before) {
			opacity: 0.3;
			animation: rotate 2s linear infinite;
		}

		:global(.orb-player .animate-pulse) {
			animation: musicWave 1.5s ease-in-out infinite;
		}

		@keyframes rotate {
			from {
				transform: rotate(0deg);
			}
			to {
				transform: rotate(360deg);
			}
		}

		@keyframes musicWave {
			0%,
			100% {
				transform: scaleY(0.5);
			}
			50% {
				transform: scaleY(1);
			}
		}

		:global(.animate-pulse) {
			animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
		}

		@keyframes pulse {
			0%,
			100% {
				opacity: 1;
			}
			50% {
				opacity: 0.5;
			}
		}

		:global(.progress-section div:hover),
		:global(.bottom-controls > div:hover) {
			transform: scaleY(1.2);
			transition: transform 0.2s ease;
		}

		@media (max-width: 768px) {
			.music-player-fab-anchor {
				right: var(--fab-group-right, 0.75rem) !important;
				bottom: calc(
					var(--fab-group-bottom, 5rem) +
						(
							var(--fab-button-size, 2.75rem) *
								var(--fab-visible-count, 1)
						) +
						(
							var(--fab-group-gap, 0.5rem) *
								(var(--fab-visible-count, 1) - 1)
						)
				) !important;
			}

			.music-player-fab-shell {
				right: 0 !important;
				bottom: 0.75rem !important;
			}

			.music-player {
				width: 280px !important;
				min-width: 280px !important;
				max-width: 280px !important;
				bottom: 0.5rem !important;
				right: 0.5rem !important;
			}
			:global(.mini-player) {
				width: 280px !important;
			}
			:global(.expanded-player) {
				width: 280px !important;
				max-width: 280px !important;
			}
			.music-player.expanded {
				width: 280px !important;
				min-width: 280px !important;
				max-width: 280px !important;
				right: 0.5rem !important;
			}
			:global(.playlist-panel) {
				width: 280px !important;
				right: 0.5rem !important;
				max-width: 280px !important;
			}
			:global(.controls) {
				gap: 8px;
			}
			:global(.controls button) {
				width: 36px;
				height: 36px;
			}
			:global(.controls button:nth-child(3)) {
				width: 44px;
				height: 44px;
			}
		}

		@media (max-width: 480px) {
			.music-player-fab-anchor {
				right: var(--fab-group-right, 0.5rem) !important;
				bottom: calc(
					var(--fab-group-bottom, 4.5rem) +
						(
							var(--fab-button-size, 2.5rem) *
								var(--fab-visible-count, 1)
						) +
						(
							var(--fab-group-gap, 0.5rem) *
								(var(--fab-visible-count, 1) - 1)
						)
				) !important;
			}

			.music-player-fab-shell {
				right: 0 !important;
				bottom: 0.75rem !important;
			}

			.music-player {
				width: 260px !important;
				min-width: 260px !important;
				max-width: 260px !important;
			}
			:global(.expanded-player) {
				width: 260px !important;
				max-width: 260px !important;
			}
			:global(.playlist-panel) {
				width: 260px !important;
				max-width: 260px !important;
				right: 0.5rem !important;
			}
			:global(.song-title) {
				font-size: 14px;
			}
			:global(.song-artist) {
				font-size: 12px;
			}
			:global(.controls) {
				gap: 6px;
				margin-bottom: 12px;
			}
			:global(.controls button) {
				width: 32px;
				height: 32px;
			}
			:global(.controls button:nth-child(3)) {
				width: 40px;
				height: 40px;
			}
			:global(.playlist-item) {
				padding: 8px 12px;
			}
			:global(.playlist-item .w-10) {
				width: 32px;
				height: 32px;
			}
		}

		@keyframes slide-up {
			from {
				transform: translateY(100%);
				opacity: 0;
			}
			to {
				transform: translateY(0);
				opacity: 1;
			}
		}

		.animate-slide-up {
			animation: slide-up 0.3s ease-out;
		}

		@media (hover: none) and (pointer: coarse) {
			:global(.music-player button),
			:global(.playlist-item) {
				min-height: 44px;
			}
			:global(.progress-section > div),
			:global(.bottom-controls > div:nth-child(2)) {
				height: 12px;
			}
		}

		@keyframes spin-continuous {
			from {
				transform: rotate(0deg);
			}
			to {
				transform: rotate(360deg);
			}
		}

		:global(.cover-container img) {
			animation: spin-continuous 3s linear infinite;
			animation-play-state: paused;
		}

		:global(.cover-container img.spinning) {
			animation-play-state: running;
		}

		:global(button.bg-\\\\[var\\\\(--primary\\\\)\\\\]) {
			box-shadow: 0 0 0 2px var(--primary);
			border: none;
		}</style>`,1);function jt(r,t){Q(t,!1);let a=ft(d.getState()),o;function c(){d.toggleMute()}function m(e){const s=e.target;if(!(s?.tagName==="INPUT"||s?.tagName==="TEXTAREA"||s?.contentEditable==="true")){if(e.key==="ArrowLeft"||e.key==="ArrowDown"){e.preventDefault(),d.setVolume(n(a).volume-.05);return}if(e.key==="ArrowRight"||e.key==="ArrowUp"){e.preventDefault(),d.setVolume(n(a).volume+.05);return}(e.key==="Enter"||e.key===" "||e.key==="m"||e.key==="M")&&(e.preventDefault(),c())}}function w(){d.hideError()}G(()=>{o=d.subscribe(e=>{V(a,e)}),d.initialize()}),J(()=>{o&&o(),d.destroy()}),at();var u=W();gt("keydown",bt,m);var S=L(u);{var _=e=>{var s=Ft(),f=L(s);{var h=i=>{var p=Ct(),l=E(p),v=E(l);Y(v,{icon:"material-symbols:error",class:"text-xl flex-shrink-0"});var k=N(v,2),b=E(k,!0);P(k);var x=N(k,2),T=E(x);Y(T,{icon:"material-symbols:close",class:"text-lg"}),P(x),P(l),P(p),ht(()=>wt(b,n(a).errorMessage)),yt("click",x,w),A(i,p)};C(f,i=>{n(a).showError&&i(h)})}var y=N(f,2);{var g=i=>{var p=W(),l=L(p);{var v=k=>{var b=$t(),x=E(b),T=E(x),O=E(T);Rt(O,{}),P(T),P(x),P(b),B(1,T,()=>scale,()=>({start:.3,duration:350,easing:K})),B(3,x,()=>zt,()=>({y:16,duration:280,opacity:.12,easing:K})),A(k,b)};C(l,k=>{n(a).isExpanded&&k(v)})}A(i,p)};C(y,i=>{i(g)})}vt(2),A(e,s)};C(S,e=>{e(_)})}A(r,u),Z()}I(["click"]);export{jt as default};
