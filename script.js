let bookings = JSON.parse(localStorage.getItem('homestayData')) || [];
let slideStartDate = new Date();
let reportMode = 'date'; 

// --- CHUYỂN TAB ---
function switchTab(mode) {
    document.querySelectorAll('.tab-pane, .nav-item').forEach(el => el.classList.remove('active'));
    document.getElementById(`tab-${mode}`).classList.add('active');
    document.getElementById(`btn-${mode}`).classList.add('active');
    
    if(mode === 'input') renderGrid(); 
    else updateReport(); // Tự động load danh sách khi mở tab báo cáo
}

// --- LOGIC BÁO CÁO (ĐÃ FIX LỖI HIỂN THỊ) ---
function setReportMode(mode) {
    reportMode = mode;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`mode-${mode}`).classList.add('active');
    
    document.getElementById('reportDate').style.display = (mode === 'date') ? 'inline-block' : 'none';
    document.getElementById('reportMonth').style.display = (mode === 'month') ? 'inline-block' : 'none';
    
    updateReport();
}

function updateReport() {
    const tbody = document.getElementById('reportTableBody');
    tbody.innerHTML = '';
    
    const dateVal = document.getElementById('reportDate').value;
    const monthVal = document.getElementById('reportMonth').value;

    // Lọc dữ liệu
    const filtered = bookings.filter(b => {
        if (reportMode === 'date') return b.in === dateVal || (dateVal >= b.in && dateVal < b.out);
        if (reportMode === 'month') return b.in.startsWith(monthVal);
        return false;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:20px; color:#999;">Không có dữ liệu cho thời gian này.</td></tr>';
        return;
    }

    filtered.forEach((b) => {
        // Tìm index gốc trong mảng bookings để lưu
        const originalIndex = bookings.findIndex(orig => orig === b);

        tbody.innerHTML += `
            <tr>
                <td><b>${b.room}</b></td>
                <td><span class="bill-link" onclick="openInvoice(${originalIndex})">${b.name}</span><br><small>${b.phone}</small></td>
                <td>${b.in.slice(5)} ➜ ${b.out.slice(5)}</td>
                <td>${(b.roomPrice || 0).toLocaleString()}đ</td>
                <td><input type="number" class="td-input" value="${b.serviceCost || 0}" onchange="tempUpdate(${originalIndex}, 'serviceCost', this.value)"></td>
                <td><input type="text" class="td-input w-150" value="${b.serviceNote || ''}" onchange="tempUpdate(${originalIndex}, 'serviceNote', this.value)"></td>
                <td class="text-bold">${(b.total || b.roomPrice).toLocaleString()}đ</td>
                <td><input type="text" class="td-input" value="${b.note || ''}" onchange="tempUpdate(${originalIndex}, 'note', this.value)"></td>
                <td><button onclick="delB(${originalIndex})" class="btn-del">✕</button></td>
            </tr>`;
    });
}

function tempUpdate(i, field, val) {
    bookings[i][field] = (field === 'serviceCost') ? parseFloat(val) : val;
    bookings[i].total = (bookings[i].roomPrice || 0) + (parseFloat(bookings[i].serviceCost) || 0);
}

function saveChanges() {
    localStorage.setItem('homestayData', JSON.stringify(bookings));
    updateReport();
    alert("Đã cập nhật dịch vụ & ghi chú!");
}

// --- HÓA ĐƠN ---
function openInvoice(i) {
    const b = bookings[i];
    const sCost = parseFloat(b.serviceCost) || 0;
    document.getElementById('modal-content').innerHTML = `
        <div class="invoice">
            <h2 style="text-align:center; color:#1a73e8;">HÓA ĐƠN</h2>
            <p>Khách: <b>${b.name}</b> (${b.phone})</p>
            <p>Phòng: <b>${b.room}</b> | Check-in: ${b.in} | Check-out: ${b.out}</p>
            <hr>
            <div style="display:flex; justify-content:space-between; margin:10px 0;">
                <span>Tiền phòng (${b.n} đêm):</span>
                <span>${(b.roomPrice || 0).toLocaleString()}đ</span>
            </div>
            <div style="display:flex; justify-content:space-between; margin:10px 0;">
                <span>Dịch vụ (${b.serviceNote || 'Khác'}):</span>
                <span>${sCost.toLocaleString()}đ</span>
            </div>
            <hr>
            <div style="display:flex; justify-content:space-between; font-weight:bold; font-size:1.2rem; color:red;">
                <span>TỔNG CỘNG:</span>
                <span>${(b.total || b.roomPrice).toLocaleString()}đ</span>
            </div>
        </div>`;
    document.getElementById('modal-overlay').style.display = 'flex';
}

// --- LỊCH & ĐẶT PHÒNG ---
function renderGrid() {
    const header = document.getElementById('gridHeader'), body = document.getElementById('gridBody');
    header.innerHTML = '<th class="sticky-col">Phòng</th>'; body.innerHTML = '';
    let dates = [];
    for(let i=0; i<7; i++) {
        let d = new Date(slideStartDate); d.setDate(d.getDate() + i);
        dates.push(d.toISOString().split('T')[0]);
        header.innerHTML += `<th>${d.getDate()}/${d.getMonth()+1}</th>`;
    }
    for(let r=1; r<=10; r++) {
        let room = 'R' + r;
        let row = `<tr><td class="sticky-col">${room}</td>`;
        dates.forEach(date => {
            let b = bookings.find(x => x.room === room && date >= x.in && date < x.out);
            row += b ? `<td class="cell-busy">${b.name}</td>` : `<td class="cell-free">Trống</td>`;
        });
        body.innerHTML += row + '</tr>';
    }
}

// (Các hàm bổ trợ: handleAuth, logout, moveSlide, exportExcel... giữ nguyên logic chuẩn)
function handleAuth() { if(document.getElementById('auth-pass').value === '123') showApp(); else alert("Sai mật khẩu!"); }
function showApp() { 
    document.getElementById('auth-overlay').style.display='none'; document.getElementById('main-content').style.display='flex';
    const now = new Date();
    document.getElementById('reportDate').value = now.toISOString().split('T')[0];
    document.getElementById('reportMonth').value = now.toISOString().slice(0, 7);
    initSlideSelectors(); switchTab('input');
}
function initSlideSelectors() {
    const monthSel = document.getElementById('slideMonth'); monthSel.innerHTML = '';
    for(let i=0; i<6; i++) {
        let d = new Date(); d.setMonth(d.getMonth() + i);
        monthSel.innerHTML += `<option value="${d.getFullYear()}-${(d.getMonth()+1).toString().padStart(2,'0')}">Tháng ${d.getMonth()+1}/${d.getFullYear()}</option>`;
    }
}
function jumpToDate() { const [y, m] = document.getElementById('slideMonth').value.split('-').map(Number); slideStartDate = new Date(y, m-1, 1); renderGrid(); }
function moveSlide(days) { slideStartDate.setDate(slideStartDate.getDate() + days); renderGrid(); }
function closeModal() { document.getElementById('modal-overlay').style.display = 'none'; }
function logout() { sessionStorage.clear(); location.reload(); }
function delB(i) { if(confirm("Xóa booking này?")) { bookings.splice(i,1); localStorage.setItem('homestayData', JSON.stringify(bookings)); updateReport(); } }

document.getElementById('bookingForm').onsubmit = function(e) {
    e.preventDefault();
    const room = document.getElementById('roomNumber').value, cin = document.getElementById('checkIn').value, cout = document.getElementById('checkOut').value;
    if(new Date(cin) >= new Date(cout)) return alert("Ngày không hợp lệ!");
    if(bookings.some(b => b.room === room && cin < b.out && cout > b.in)) return alert("Phòng đã có người!");

    const manual = parseFloat(document.getElementById('manualPrice').value) || 0;
    let tRoom = 0, n = 0, d = new Date(cin), end = new Date(cout);
    while(d < end) {
        tRoom += manual > 0 ? manual : (d.getDay() === 6 ? 1500000 : 1200000);
        d.setDate(d.getDate() + 1); n++;
    }

    bookings.push({
        name: document.getElementById('guestName').value, phone: document.getElementById('guestPhone').value,
        room, in: cin, out: cout, n, roomPrice: tRoom, total: tRoom,
        serviceCost: 0, serviceNote: "", note: ""
    });
    localStorage.setItem('homestayData', JSON.stringify(bookings));
    this.reset(); renderGrid(); alert("Đã đặt phòng!");
};

function exportExcel() {
    const data = bookings.map(b => ({ "Phòng": b.room, "Khách": b.name, "Vào": b.in, "Ra": b.out, "Tổng": b.total }));
    XLSX.writeFile(XLSX.utils.book_append_sheet(XLSX.utils.book_new(), XLSX.utils.json_to_sheet(data), "Report"), "Report.xlsx");
}
window.onload = () => { if(sessionStorage.getItem('isLoggedIn')) showApp(); };