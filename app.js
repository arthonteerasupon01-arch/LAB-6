const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const dogTarget = document.querySelector('#dog-target');
const catMotion = document.querySelector('#cat-motion');
const powerRing = document.querySelector('#power-ring');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const dogStatus = document.querySelector('#dog-status');
const message = document.querySelector('#message');

// เก็บสถานะการ์ดแยกกัน ทำให้ส่องใบไหนก่อนก็ได้
const state = { catSeen: false, itemSeen: false, dogSeen: false };
let mood = 'normal'; // 'normal' | 'powered' | 'scared'

function shouldScareCat() {
  return state.catSeen && state.dogSeen;
}

function shouldPowerCat() {
  return state.catSeen && state.itemSeen && !state.dogSeen;
}

function render() {
  const nextMood = shouldScareCat()
    ? 'scared'
    : shouldPowerCat()
      ? 'powered'
      : 'normal';

  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  dogStatus.textContent = state.dogSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  if (nextMood !== mood) {
    mood = nextMood;
    catMotion.removeAttribute('animation__power');
    catMotion.removeAttribute('animation__scare');
    catMotion.setAttribute('position', '0 0 0');
    message.classList.toggle('powered', mood === 'powered');
    message.classList.toggle('scared', mood === 'scared');

    if (mood === 'scared') {
      powerRing.setAttribute('visible', true);
      powerRing.setAttribute('material', 'shader: flat; color: #ff4d4f; side: double');
      catMotion.setAttribute('animation__scare', {
        property: 'position', from: '-0.04 0 0', to: '0.04 0 0',
        dur: 70, dir: 'alternate', loop: true, easing: 'linear'
      });
    } else if (mood === 'powered') {
      powerRing.setAttribute('visible', true);
      powerRing.setAttribute('material', 'shader: flat; color: #ffd04e; side: double');
      catMotion.setAttribute('animation__power', {
        property: 'position', from: '0 0 0', to: '0 0.12 0',
        dur: 420, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      powerRing.setAttribute('visible', false);
    }
  }

  if (mood === 'scared') {
    message.textContent = state.itemSeen
      ? 'แมวกลัวหมา! เอาการ์ดหมาออกก่อนจึงจะได้พลัง'
      : 'แมวตกใจหมา! รีบเอาการ์ดหมาออก';
  } else if (mood === 'powered') {
    message.textContent = 'แมวได้พลังแล้ว!';
  } else if (state.catSeen) {
    message.textContent = 'แมวรอไอเท็มปลา · ขยับการ์ดปลาเข้ากล้อง';
  } else if (state.dogSeen && state.itemSeen) {
    message.textContent = 'พบปลาและหมา · ระวังแมวกลัวหมา';
  } else if (state.dogSeen) {
    message.textContent = 'พบการ์ดหมา · แมวจะกลัวถ้าเจอกัน';
  } else if (state.itemSeen) {
    message.textContent = 'พบไอเท็มปลา · ขยับการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมว ปลา หรือหมา';
  }
}

// key ระบุว่าจะอัปเดต catSeen, itemSeen หรือ dogSeen ตามการ์ดที่ส่งเข้ามา
function watchTarget(target, key) {
  // พบการ์ดใบนี้ ให้ตั้งสถานะเป็น true แล้วตรวจเงื่อนไขอีกครั้ง
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  // ติดตามการ์ดใบนี้ไม่ได้แล้ว ให้ตั้งสถานะเป็น false แล้วอัปเดตหน้าจอและสถานะแมว
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(dogTarget, 'dogSeen');
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
