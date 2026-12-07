(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=`https://node-day-1-6wba.onrender.com`,t=document.querySelector.bind(document);document.querySelectorAll.bind(document);var n=t(`.add-btn`),r=t(`#addTaskModal`),i=t(`.modal-close`),a=t(`.todo-app-form`),o=t(`#tasksList`),s=t(`#cancelBtn`),c=t(`.search-input`),l=t(`.tab-list`),u=t(`#taskTitle`),d=[],f=null,p=`active`;async function m(){let t=await fetch(`${e}/api/tasks`);if(!t.ok)throw Error(`Không thể tải danh sách công việc.`);d=await t.json(),S()}async function h(t){let n=await fetch(`${e}/api/tasks`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({title:t})});if(!n.ok)throw Error(`Không thể thêm công việc.`);return n.json()}async function g(t,n,r){let i=await fetch(`${e}/api/tasks/${t}`,{method:`PUT`,headers:{"Content-Type":`application/json`},body:JSON.stringify({title:n,isCompleted:r})});if(!i.ok)throw Error(`Không thể cập nhật công việc.`);return i.json()}async function _(t){if(!(await fetch(`${e}/api/tasks/${t}`,{method:`DELETE`})).ok)throw Error(`Không thể xóa công việc.`);return!0}function v(e,t=null){let n=e.trim().toLowerCase();return d.some(e=>e.id!==t&&e.title.trim().toLowerCase()===n)}function y(){r.classList.add(`show`),setTimeout(()=>{u.focus()},100)}function b(){r.classList.remove(`show`);let e=r.querySelector(`.modal-title`);e&&(e.textContent=e.dataset.original||`Add New Task`,delete e.dataset.original);let t=r.querySelector(`.btn-submit`);t&&(t.textContent=t.dataset.original||`Create Task`,delete t.dataset.original);let n=r.querySelector(`.modal`);n&&setTimeout(()=>{n.scrollTop=0},300),a.reset(),f=null}n.addEventListener(`click`,y),s.addEventListener(`click`,b),i.addEventListener(`click`,b),a.addEventListener(`submit`,async function(e){e.preventDefault();let t=u.value.trim();if(!t)alert(`Vui lòng nhập tiêu đề công việc.`);else if(v(t,f))alert(`Tiêu đề công việc đã tồn tại!`);else try{if(f!==null){let e=d.find(e=>e.id===f);if(!e)throw Error(`Không tìm thấy công việc cần sửa.`);await g(f,t,e.isCompleted),w({title:`Thành công!`,message:`Đã cập nhật công việc.`,type:`success`})}else await h(t),w({title:`Thành công!`,message:`Đã thêm một công việc mới.`,type:`success`});b(),await m()}catch(e){console.error(e),w({title:`Có lỗi xảy ra!`,message:e.message,type:`error`})}}),o.addEventListener(`click`,async function(e){let t=e.target.closest(`.edit-btn`),n=e.target.closest(`.delete-btn`);if(t){let e=Number(t.dataset.id),n=d.find(t=>t.id===e);if(!n)return;f=n.id,u.value=n.title;let i=r.querySelector(`.modal-title`);i&&(i.dataset.original=i.textContent,i.textContent=`Edit Task`);let a=r.querySelector(`.btn-submit`);a&&(a.dataset.original=a.textContent,a.textContent=`Save Task`),y()}else if(n){let e=Number(n.dataset.id),t=d.find(t=>t.id===e);if(!t||!confirm(`Bạn chắc chắn muốn xóa công việc "${t.title}"?`))return;try{await _(e),await m(),w({title:`Đã xóa!`,message:`Đã xóa công việc "${t.title}".`,type:`success`})}catch(e){console.error(e),w({title:`Có lỗi xảy ra!`,message:e.message,type:`error`})}}}),o.addEventListener(`change`,async function(e){let t=e.target.closest(`.task-checkbox`);if(!t)return;let n=Number(t.dataset.id),r=d.find(e=>e.id===n);if(r)try{await g(r.id,r.title,t.checked),await m()}catch(e){console.error(e),t.checked=r.isCompleted,w({title:`Có lỗi xảy ra!`,message:e.message,type:`error`})}});function x(e){let t=c.value.trim();o.innerHTML=e.length===0?t?`
                <li>
                    Không tìm thấy công việc nào khớp với từ khóa
                    "${C(t)}".
                </li>
            `:`
                <li>Không có công việc nào trong mục này.</li>
            `:e.map(e=>`
                <li class="task-card ${e.isCompleted?`completed`:``}">
                    <div class="task-header">

                        <label class="task-checkbox-label">
                            <input
                                type="checkbox"
                                class="task-checkbox"
                                data-id="${e.id}"
                                ${e.isCompleted?`checked`:``}
                            />
                        </label>

                        <h3 class="task-title">
                            ${C(e.title)}
                        </h3>

                        <button type="button" class="task-menu">
                            <i class="fa-solid fa-ellipsis fa-icon"></i>
                        </button>

                        <div class="dropdown-menu">
                            <div
                                class="dropdown-item edit-btn"
                                data-id="${e.id}"
                            >
                                <i class="fa-solid fa-pen-to-square fa-icon"></i>
                                Edit
                            </div>

                            <div
                                class="dropdown-item delete delete-btn"
                                data-id="${e.id}"
                            >
                                <i class="fa-solid fa-trash fa-icon"></i>
                                Delete
                            </div>
                        </div>
                    </div>

                    <p class="task-status">
                        ${e.isCompleted?`Completed`:`Active`}
                    </p>
                </li>
            `).join(``)}function S(){let e=[...d],t=c.value.trim().toLowerCase();t?e=d.filter(e=>e.title.toLowerCase().includes(t)):p===`active`?e=d.filter(e=>!e.isCompleted):p===`completed`&&(e=d.filter(e=>e.isCompleted)),x(e)}c.addEventListener(`input`,function(){c.value.trim()?l.querySelectorAll(`.tab-button`).forEach(e=>e.classList.remove(`active`)):l.querySelector(`[data-filter="${p}"]`)?.classList.add(`active`),S()}),l.addEventListener(`click`,function(e){let t=e.target.closest(`.tab-button`);t&&(c.value=``,l.querySelectorAll(`.tab-button`).forEach(e=>e.classList.remove(`active`)),t.classList.add(`active`),p=t.dataset.filter,S())});function C(e=``){let t=document.createElement(`div`);return t.textContent=String(e),t.innerHTML}function w({title:e=``,message:n=``,type:r=`info`,duration:i=3e3}){let a=t(`#toast`);if(!a)return;let o=document.createElement(`div`),s={success:`fas fa-check-circle`,info:`fas fa-info-circle`,warning:`fas fa-exclamation-circle`,error:`fas fa-exclamation-circle`},c=s[r]||s.info,l=(i/1e3).toFixed(2);o.classList.add(`toast`,`toast--${r}`),o.style.animation=`
        slideInLeft ease .3s,
        fadeOut linear 1s ${l}s forwards
    `,o.innerHTML=`
        <div class="toast__icon">
            <i class="${c}"></i>
        </div>

        <div class="toast__body">
            <h3 class="toast__title">${C(e)}</h3>
            <p class="toast__msg">${C(n)}</p>
        </div>

        <div class="toast__close">
            <i class="fas fa-times"></i>
        </div>
    `,a.appendChild(o);let u=setTimeout(()=>{o.remove()},i+1e3);o.addEventListener(`click`,function(e){e.target.closest(`.toast__close`)&&(o.remove(),clearTimeout(u))})}m().catch(e=>{console.error(e),o.innerHTML=`
        <li>Không thể tải danh sách công việc. Vui lòng thử lại.</li>
    `});