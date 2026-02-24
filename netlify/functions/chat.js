// File: netlify/functions/chat.js

exports.handler = async function(event, context) {
    // 1. Chỉ chấp nhận phương thức POST từ Giao diện
    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" };
    }

    // 2. Kéo API Key từ cài đặt Environment Variables của Netlify
    const API_KEY = process.env.GEMINI_API_KEY;
    
    // Nếu Netlify chưa nhận được Key, báo lỗi để dễ fix
    if (!API_KEY) {
        return { 
            statusCode: 500, 
            body: JSON.stringify({ error: 'Chưa tìm thấy GEMINI_API_KEY trên hệ thống Netlify.' }) 
        };
    }

    // 3. Cấu hình Model Google
    const MODEL = 'gemini-2.5-flash';
    const GOOGLE_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

    try {
        // 4. Lấy gói tin nhắn từ giao diện và chuyển thẳng lên Google
        const response = await fetch(GOOGLE_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: event.body
        });

        const data = await response.json();

        // Xử lý nếu Google từ chối (VD: do sai Key)
        if (!response.ok) {
            return { 
                statusCode: response.status, 
                body: JSON.stringify(data) 
            };
        }

        // 5. Trả câu trả lời thành công về lại cho Giao diện
        return {
            statusCode: 200,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        };
        
    } catch (error) {
        return { 
            statusCode: 500, 
            body: JSON.stringify({ error: 'Lỗi trong quá trình kết nối với máy chủ AI', details: error.message }) 
        };
    }
};