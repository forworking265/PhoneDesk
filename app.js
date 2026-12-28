const $ = (id) => document.getElementById(id);
let currentLang = 'ru';
let currentView = 'workspace';
const translations = {
  ru: {workspace:'Рабочая область',devices:'Устройства',tools:'Инструменты',settings:'Настройки',find:'Найти Android',refresh:'Обновить',connect:'Подключить по Wi-Fi'},
  en: {workspace:'Workspace',devices:'Devices',tools:'Tools',settings:'Settings',find:'Find Android',refresh:'Refresh',connect:'Connect over Wi-Fi'}
};
function showModal(html){ $('modalContent').innerHTML=html; $('modal').classList.remove('hidden'); }
function closeModal(){ $('modal').classList.add('hidden'); }
$('modalClose').addEventListener('click', closeModal);
$('modal').addEventListener('click', e=>{if(e.target===$('modal'))closeModal();});
function go(view){
  currentView=view;
  document.querySelectorAll('.view').forEach(v=>v.classList.add('hidden'));
  $(view+'View').classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  $('pageTitle').textContent=translations[currentLang][view];
}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>go(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
function toggleTheme(){
  const next=document.documentElement.dataset.theme==='light'?'dark':'light';
  document.documentElement.dataset.theme=next;
  localStorage.setItem('phonedesk-theme',next);
  $('themeToggle').textContent=next==='light'?'☾':'☼';
}
const savedTheme=localStorage.getItem('phonedesk-theme')||'dark';
document.documentElement.dataset.theme=savedTheme;
$('themeToggle').textContent=savedTheme==='light'?'☾':'☼';
$('themeToggle').addEventListener('click',toggleTheme);
$('settingsTheme').addEventListener('click',toggleTheme);
$('languageToggle').addEventListener('click',()=>{
  currentLang=currentLang==='ru'?'en':'ru';
  $('languageToggle').textContent=currentLang.toUpperCase();
  go(currentView);
});
$('settingsLang').addEventListener('click',()=>$('languageToggle').click());

function renderDevices(devices){
  const list=$('deviceList');
  if(!devices.length){
    list.innerHTML='<div class="empty-state"><div class="empty-icon">⌁</div><b>Пока нет подключённых устройств</b><span>Подключите Android по USB с включённой отладкой или настройте беспроводное ADB-подключение.</span></div>';
    return;
  }
  list.innerHTML=devices.map((d,i)=>`<div class="device-row"><div class="device-icon android">A</div><div class="device-row-info"><b>${escapeHtml(d.model)}</b><span>${escapeHtml(d.transport)} · ${escapeHtml(d.serial)}</span></div><button class="primary-btn launch-device" data-index="${i}">Открыть управление</button></div>`).join('');
  list.querySelectorAll('.launch-device').forEach(btn=>btn.addEventListener('click',async()=>{
    const result=await window.phoneDesk.launchAndroid(devices[Number(btn.dataset.index)].serial);
    showModal(`<h2>${result.ok?'Запуск Android':'Не удалось запустить'}</h2><p>${escapeHtml(result.message)}</p><div class="modal-actions"><button class="primary-btn" id="okModal">Понятно</button></div>`);
    $('okModal').addEventListener('click',closeModal);
  }));
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function scan(){
  $('deviceList').innerHTML='<div class="empty-state"><b>Поиск устройств…</b><span>Проверяем ADB</span></div>';
  const result=await window.phoneDesk.scanAndroid();
  if(!result.available){
    $('deviceList').innerHTML=`<div class="empty-state"><b>ADB пока не обнаружен</b><span>${escapeHtml(result.message)}</span></div>`;
    return;
  }
  renderDevices(result.devices);
}
$('scanAndroid').addEventListener('click',scan);
$('refreshDevices').addEventListener('click',scan);
$('wifiConnect').addEventListener('click',async()=>{
  const address=$('wifiAddress').value.trim();
  $('wifiStatus').textContent='Подключение…';
  const result=await window.phoneDesk.connectWifi(address);
  $('wifiStatus').textContent=result.message;
  if(result.ok) setTimeout(scan,1200);
});
$('androidHelp').addEventListener('click',()=>showModal(`<h2>Подключение Android</h2><p>1. Включите параметры разработчика на своём телефоне.</p><p>2. Включите «Отладка по USB».</p><p>3. Подключите телефон кабелем и подтвердите доверие к этому компьютеру на самом телефоне.</p><p>4. Установите Android Platform Tools (ADB) и scrcpy в Windows, затем повторите поиск.</p><p>Для Wi-Fi используйте «Беспроводную отладку» и адрес с портом, который показывает сам телефон.</p><div class="modal-actions"><button class="primary-btn" id="adbLink">Документация ADB</button><button class="subtle-btn" id="done">Закрыть</button></div>`));
$('iphoneHelp').addEventListener('click',()=>showModal(`<h2>Подключение iPhone через AirPlay</h2><p>Компьютер и iPhone должны находиться в одной локальной Wi-Fi сети.</p><p>На iPhone откройте Пункт управления → Повтор экрана и выберите совместимый AirPlay-приёмник на компьютере.</p><p>В следующей итерации мы подключим AirPlay-приёмник непосредственно к PhoneDesk. Пока этот модуль не встроен в сборку.</p><div class="modal-actions"><button class="primary-btn" id="done">Понятно</button></div>`));
$('iphoneInfo').addEventListener('click',()=>showModal(`<h2>Что доступно на iPhone</h2><p>AirPlay позволяет передавать изображение и звук на компьютер. PhoneDesk сможет показывать трансляцию, делать скриншоты, записывать сессию и рисовать поверх изображения.</p><p>Обычное стороннее Windows-приложение не получает универсального права нажимать кнопки и выполнять свайпы внутри iOS. Поэтому полноценное сенсорное управление не обещается.</p><div class="modal-actions"><button class="primary-btn" id="done">Понятно</button></div>`));
$('openScrcpy').addEventListener('click',()=>window.phoneDesk.openExternal('https://github.com/Genymobile/scrcpy'));
document.addEventListener('click',e=>{
  if(e.target.id==='done')closeModal();
  if(e.target.id==='adbLink')window.phoneDesk.openExternal('https://developer.android.com/tools/adb');
});
