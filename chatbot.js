// File: chatbot.js (Frontend)

// 1. GỌI ĐẾN MÁY CHỦ NETLIFY (Tuyệt đối không để API Key ở đây)
const API_URL = '/.netlify/functions/chat';

// 2. DỮ LIỆU ĐÀO TẠO MÔN TTT
const kienThucTTT = `
Bạn là Trợ giảng AI của Viện đào tạo Victoria, phụ trách tư vấn chuyên sâu môn TTT (Train The Trainer).

1. THÔNG TIN KHÓA HỌC
- Tên khóa học: Train The Trainer - Đào tạo Thực chiến
- Đơn vị tổ chức: Victoria Institute
- Phương pháp học: "Learning by Doing" - 70% Thực hành.

2. ĐỐI TƯỢNG THAM GIA: Quản lý, Lãnh đạo, Chuyên viên L&D, Chuyên gia kỹ thuật, Trainer khát vọng.

3. HỌC PHÍ & LỊCH:
- Giá gốc: 8.000.000đ -> Ưu đãi 30% còn 5.590.000đ.
- Tháng 03: TP. HCM (15 & 16/03)
- Tháng 05: Hà Nội (10 & 11/05)
- Tháng 07: TP. HCM (22 & 23/07)

Quy tắc: Xưng "mình" gọi "bạn". Trả lời ngắn gọn, chuyên nghiệp, khuyên khách để lại SĐT hoặc đăng ký trên web để nhận ưu đãi. Hotline: 0372.398.721.
`;

let chatHistory = []; 

// 3. LOGIC GIAO DIỆN BẬT/TẮT
function toggleChat() {
    const chatContainer = document.getElementById('chatbot-container');
    if (chatContainer.classList.contains('hidden')) {
        chatContainer.classList.remove('hidden');
        setTimeout(() => chatContainer.classList.remove('opacity-0', 'scale-95', 'translate-y-4'), 10);
        document.getElementById('chat-input').focus();
    } else {
        chatContainer.classList.add('opacity-0', 'scale-95', 'translate-y-4');
        setTimeout(() => chatContainer.classList.add('hidden'), 300);
    }
}

const chatInput = document.getElementById('chat-input');
if(chatInput) {
    chatInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') sendMessage();
    });
}

// 4. LOGIC GỬI TIN NHẮN
async function sendMessage() {
    if(!chatInput) return;
    const userMessage = chatInput.value.trim();
    if (!userMessage) return;

    appendMessage(userMessage, 'user');
    chatInput.value = '';
    const loadingId = showLoading();

    chatHistory.push({ "role": "user", "parts": [{ "text": userMessage }] });

    try {
        // Gửi dữ liệu lên Netlify Function thay vì Google
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: kienThucTTT }] },
                contents: chatHistory
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("🚨 Lỗi từ Backend:", data);
            throw new Error("Lỗi API Backend");
        }

        const aiText = data.candidates[0].content.parts[0].text;
        chatHistory.push({ "role": "model", "parts": [{ "text": aiText }] });

        removeLoading(loadingId);
        appendMessage(aiText, 'ai');

    } catch (error) {
        removeLoading(loadingId);
        appendMessage("Hệ thống đang bận cập nhật. Bạn vui lòng gọi Zalo **0372.398.721** nhé!", 'ai');
        chatHistory.pop(); 
    }
}

// 5. HIỂN THỊ GIAO DIỆN CHAT
function appendMessage(text, sender) {
    const chatBody = document.getElementById('chat-body');
    if(!chatBody) return;
    const div = document.createElement('div');
    div.className = sender === 'user' ? "flex items-end justify-end gap-2 max-w-[85%] self-end" : "flex items-start gap-2 max-w-[85%]";
    const avatar = sender === 'ai' ? `<div class="w-8 h-8 rounded-full bg-victoria-gold flex items-center justify-center text-white text-xs flex-shrink-0"><i class="fa-solid fa-robot"></i></div>` : ``;
    const bubbleClass = sender === 'user' ? "bg-victoria-red text-white p-3 rounded-2xl rounded-tr-none shadow-sm text-sm" : "bg-white p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-gray-700 border border-gray-100";
    let formattedText = text.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
    div.innerHTML = `${avatar}<div class="${bubbleClass}">${formattedText}</div>`;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
}

function showLoading() {
    const chatBody = document.getElementById('chat-body');
    if(!chatBody) return null;
    const id = 'loading-' + Date.now();
    const div = document.createElement('div');
    div.id = id;
    div.className = "flex items-start gap-2 max-w-[85%]";
    div.innerHTML = `<div class="w-8 h-8 rounded-full bg-victoria-gold flex items-center justify-center text-white text-xs flex-shrink-0"><i class="fa-solid fa-robot"></i></div><div class="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-gray-500 border border-gray-100 flex gap-1 items-center"><div class="w-2 h-2 bg-gray-400 rounded-full typing-dot"></div><div class="w-2 h-2 bg-gray-400 rounded-full typing-dot"></div><div class="w-2 h-2 bg-gray-400 rounded-full typing-dot"></div></div>`;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
    return id;
}

function removeLoading(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}