// دالة تيسير الوصول - تكبير وتصغير النصوص وتحويل الكلام إلى صوت

// متغيرات عامة
let currentFontSize = 100; // النسبة المئوية لحجم الخط
const fontStep = 10; // مقدار التكبير/التصغير
const minFontSize = 70;
const maxFontSize = 150;

// متغيرات تحويل النص إلى صوت
let speechSynthesis = window.speechSynthesis;
let currentUtterance = null;
let isSpeaking = false;

// تهيئة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // استعادة حجم الخط المحفوظ
    const savedFontSize = localStorage.getItem('hotelFontSize');
    if (savedFontSize) {
        currentFontSize = parseInt(savedFontSize);
        applyFontSize();
    }

    // إضافة مستمعي الأحداث للأزرار
    setupAccessibilityButtons();
});

// إعداد أزرار تيسير الوصول
function setupAccessibilityButtons() {
    // زر تكبير النص
    const increaseBtn = document.getElementById('increase-font');
    if (increaseBtn) {
        increaseBtn.addEventListener('click', increaseFont);
    }

    // زر تصغير النص
    const decreaseBtn = document.getElementById('decrease-font');
    if (decreaseBtn) {
        decreaseBtn.addEventListener('click', decreaseFont);
    }

    // زر إعادة ضبط الحجم
    const resetBtn = document.getElementById('reset-font');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetFontSize);
    }

    // زر تحويل النص إلى صوت
    const speakBtn = document.getElementById('speak-text');
    if (speakBtn) {
        speakBtn.addEventListener('click', speakPageContent);
    }

    // زر إيقاف الصوت
    const stopBtn = document.getElementById('stop-speech');
    if (stopBtn) {
        stopBtn.addEventListener('click', stopSpeech);
    }
}

// تكبير النص
function increaseFont() {
    if (currentFontSize < maxFontSize) {
        currentFontSize += fontStep;
        applyFontSize();
        saveFontSize();
    }
}

// تصغير النص
function decreaseFont() {
    if (currentFontSize > minFontSize) {
        currentFontSize -= fontStep;
        applyFontSize();
        saveFontSize();
    }
}

// إعادة ضبط حجم الخط
function resetFontSize() {
    currentFontSize = 100;
    applyFontSize();
    saveFontSize();
}

// تطبيق حجم الخط على الصفحة
function applyFontSize() {
    document.body.style.fontSize = currentFontSize + '%';
    
    // تحديث حالة الأزرار
    const decreaseBtn = document.getElementById('decrease-font');
    const increaseBtn = document.getElementById('increase-font');
    const resetBtn = document.getElementById('reset-font');
    
    if (decreaseBtn) {
        decreaseBtn.disabled = currentFontSize <= minFontSize;
    }
    if (increaseBtn) {
        increaseBtn.disabled = currentFontSize >= maxFontSize;
    }
    if (resetBtn) {
        resetBtn.disabled = currentFontSize === 100;
    }
}

// حفظ حجم الخط في LocalStorage
function saveFontSize() {
    localStorage.setItem('hotelFontSize', currentFontSize);
}

// تحويل نص الصفحة إلى صوت
function speakPageContent() {
    // إيقاف أي صوت正在进行
    if (isSpeaking) {
        stopSpeech();
        return;
    }

    // جمع النصوص من الصفحة
    const textToSpeak = collectPageText();
    
    if (!textToSpeak) {
        alert('لا يوجد نص للقراءة');
        return;
    }

    // إنشاء عنصر utterance
    currentUtterance = new SpeechSynthesisUtterance(textToSpeak);
    
    // 设置阿拉伯语
    currentUtterance.lang = 'ar-SA';
    currentUtterance.rate = 0.9; // скорость речи
    currentUtterance.pitch = 1;

    // 处理语音事件
    currentUtterance.onstart = function() {
        isSpeaking = true;
        updateSpeakButton();
    };

    currentUtterance.onend = function() {
        isSpeaking = false;
        updateSpeakButton();
    };

    currentUtterance.onerror = function() {
        isSpeaking = false;
        updateSpeakButton();
    };

    // 开始朗读
    speechSynthesis.speak(currentUtterance);
}

// جمع النصوص من الصفحة (تجاهل النصوص المتكررة)
function collectPageText() {
    const mainContent = document.querySelector('main') || document.querySelector('.page-content') || document.querySelector('.container');
    const elements = mainContent.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li, label, span');
    
    let text = '';
    elements.forEach(el => {
        const textContent = el.textContent.trim();
        if (textContent && textContent.length > 0) {
            text += textContent + '. ';
        }
    });

    return text;
}

// إيقاف الصوت
function stopSpeech() {
    speechSynthesis.cancel();
    isSpeaking = false;
    updateSpeakButton();
}

// تحديث حالة زر التحدث
function updateSpeakButton() {
    const speakBtn = document.getElementById('speak-text');
    const stopBtn = document.getElementById('stop-speech');
    
    if (speakBtn) {
        speakBtn.textContent = isSpeaking ? '⏹️ إيقاف المؤقت' : '🔊 قراءة الصفحة';
    }
    
    if (stopBtn) {
        stopBtn.style.display = isSpeaking ? 'inline-block' : 'none';
    }
}

// دالة للقراءة عند تحديد نص
function speakSelectedText() {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    
    if (selectedText) {
        // إيقاف الصوت الحالي
        stopSpeech();
        
        currentUtterance = new SpeechSynthesisUtterance(selectedText);
        currentUtterance.lang = 'ar-SA';
        currentUtterance.rate = 0.9;
        
        speechSynthesis.speak(currentUtterance);
    }
}

// إضافة دعم تحديد النص للقراءة
document.addEventListener('mouseup', function() {
    setTimeout(function() {
        const selection = window.getSelection();
        if (selection.toString().trim().length > 0) {
            // يمكن إضافة زر للقراءة هنا
        }
    }, 10);
});

