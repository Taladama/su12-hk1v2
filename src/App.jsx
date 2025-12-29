import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  BookOpen, CheckCircle, XCircle, RefreshCw, ChevronRight, ChevronLeft, 
  Award, Menu, Moon, Sun, Zap, Shuffle, RotateCcw, Eye, 
  Clock, BarChart2, X, GraduationCap, PlayCircle, Layers, Star
} from 'lucide-react';

// --- SOUND UTILS (Optimized: Single AudioContext) ---
// Use a singleton pattern to reuse the AudioContext
const audioCtxRef = { current: null };

const getAudioContext = () => {
  if (!audioCtxRef.current) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtxRef.current = new AudioContext();
    }
  }
  // Resume context if it's suspended (browser autoplay policy)
  if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
    audioCtxRef.current.resume();
  }
  return audioCtxRef.current;
};

const playSound = (type) => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'fanfare') {
       const now = ctx.currentTime;
       [0, 0.2, 0.4, 0.6].forEach((t, i) => {
           const o = ctx.createOscillator();
           const g = ctx.createGain();
           o.connect(g);
           g.connect(ctx.destination);
           o.type = 'triangle';
           o.frequency.value = [523.25, 659.25, 783.99, 1046.50][i];
           g.gain.setValueAtTime(0.1, now + t);
           g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.4);
           o.start(now + t);
           o.stop(now + t + 0.4);
       });
    }
  } catch (e) {
    console.error("Audio play failed", e);
  }
};

// --- DATABASE ---
const DB = {
  lessons: [
    { id: 'topic3', title: 'Chủ đề 3: Việt Nam 1954 - 1975', description: 'Kháng chiến chống Mỹ & Bảo vệ biên giới' },
    { id: 'topic4', title: 'Chủ đề 4: Công cuộc đổi mới', description: 'Từ năm 1986 đến nay' },
    { id: 'topic5', title: 'Chủ đề 5: Lịch sử đối ngoại', description: 'Việt Nam thời cận - hiện đại' },
  ],
  questions: [
    // ================= CHỦ ĐỀ 3: VIỆT NAM 1954 - 1975 =================
    { id: '3_41', lessonId: 'topic3', type: 'mcq', question: "Chiến lược Chiến tranh đặc biệt của Mỹ được tiến hành", options: ["thông qua kế hoạch xây dựng hàng rào Mắc Na-ma-ra và hệ thống ấp chiến lược.", "thông qua chiến thuật trực thăng vận trên biển và xây dựng làng chiến đấu ở khu vực đồng bằng.", "dưới sự chỉ huy các tướng lĩnh chính quyền Sài Gòn, được tiến hành chủ yếu bằng quân đội Mỹ.", "dưới sự chỉ huy của hệ thống cố vấn Mỹ, dựa vào trang bị vũ khí và phương tiện kĩ thuật của Mỹ."], correctAnswer: 3 },
    { id: '3_42', lessonId: 'topic3', type: 'mcq', question: "Năm 1961, tổ chức nào sau đây đã ra đời ở miền Nam Việt Nam?", options: ["Quân đội Nhân dân giải phóng miền Nam.", "Quân đội Giải phóng Việt Nam.", "Giải phóng quân miền Nam.", "Quân Giải phóng miền Nam Việt Nam."], correctAnswer: 3 },
    { id: '3_43', lessonId: 'topic3', type: 'mcq', question: "Nội dung nào sau đây không phải là kết quả và thắng lợi của quân dân miền Nam trong chiến đấu chống chiến lược Chiến tranh đặc biệt của Mỹ?", options: ["Chiến thắng Ấp Bắc, Bình Giã, Ba Gia, Đồng Xoài.", "Hệ thống ấp chiến lược của Mỹ ở đô thị bị phá huỷ.", "Phong trào đấu tranh chính trị ở các đô thị phát triển mạnh.", "Phong trào phá ấp chiến lược diễn ra mạnh mẽ, quyết liệt."], correctAnswer: 1 },
    { id: '3_44', lessonId: 'topic3', type: 'mcq', question: "Từ năm 1954 đến năm 1967, quân dân miền Nam chủ yếu tiến hành kháng chiến chống Mỹ trên hai mặt trận nào sau đây?", options: ["Quân sự, địch vận.", "Chính trị, văn hoá.", "Quân sự, ngoại giao.", "Chính trị, quân sự."], correctAnswer: 3 },
    { id: '3_45', lessonId: 'topic3', type: 'mcq', question: "Chiến lược Chiến tranh cục bộ của Mỹ được tiến hành", options: ["chủ yếu bằng quân đội Mỹ, kết hợp với quân đội các nước thuộc lực lượng Đồng minh.", "chủ yếu bằng quân đội Mỹ, kết hợp với quân đồng minh của Mỹ và quân đội Sài Gòn.", "nhằm thay thế chiến lược Việt Nam hoá chiến tranh.", "sau khi Mỹ thất bại trong chiến tranh phá hoại miền Bắc."], correctAnswer: 1 },
    { id: '3_46', lessonId: 'topic3', type: 'mcq', question: "Chiến lược Việt Nam hoá chiến tranh của Mỹ được tiến hành", options: ["chủ yếu bằng lực lượng quân đội Sài Gòn và quân đội Mỹ.", "chủ yếu bằng lực lượng quân đội Sài Gòn và quân đội đồng minh của Mỹ.", "chủ yếu bằng lực lượng quân đội Sài Gòn, do chính quyền Mỹ trực tiếp chỉ huy.", "chủ yếu bằng lực lượng quân đội Sài Gòn, có sự phối hợp với lực lượng của Mỹ."], correctAnswer: 3 },
    { id: '3_47', lessonId: 'topic3', type: 'mcq', question: "So sánh lực lượng ở miền Nam thay đổi lớn theo hướng có lợi cho cách mạng Việt Nam từ sau sự kiện nào sau đây?", options: ["Chiến dịch Đường 9 - Khe Sanh (1969).", "Chiến dịch Phước Bình - Bù Đốp (1969).", "Đàm phán bốn bên tại Hội nghị Pa-ri (1969).", "Hiệp định Pa-ri được kí kết (1973)."], correctAnswer: 3 },
    
    // Câu 48: Đúng Sai (SSSD)
    { 
      id: '3_48', lessonId: 'topic3', type: 'tf', 
      question: "Cho bảng dữ kiện sau đây về kết quả của miền Bắc trong chống chiến tranh phá hoại của Mỹ và chi viện cho chiến trường từ năm 1964 đến năm 1975:", 
      tableData: {
        headers: ["Nội dung", "Thời gian", "Thành tựu"],
        rows: [
          ["Chi viện cán bộ, bộ đội, TNXP cho chiến trường", "1965 - 1968", "Hơn 30 vạn người"],
          ["", "1972", "Hơn 22 vạn bộ đội"],
          ["", "1973 - 1974", "Gần 22 vạn người"],
          ["", "2 tháng đầu 1975", "Hơn 57 vạn bộ đội"],
          ["Bắn rơi máy bay Mỹ", "1964 - 1968 (lần 1)", "3.243 chiếc"],
          ["", "1972 - 1973 (lần 2)", "735 chiếc"],
          ["Bắn cháy, bắn chìm tàu chiến", "1964 - 1968", "143 chiếc"],
          ["", "1972 - 1973", "125 chiếc"]
        ]
      },
      subQuestions: [
        { text: "Bảng dữ kiện cho thấy miền Bắc trở thành hậu phương của miền Nam, Lào và Cam-pu-chia.", correct: false },
        { text: "Bảng dữ kiện cho thấy miền Bắc đạt được những thành tựu to lớn trong xây dựng chủ nghĩa xã hội.", correct: false },
        { text: "Bảng dữ kiện cho thấy miền Bắc đã chi viện đầy đủ và đóng vai trò quyết định trực tiếp đối với mọi thắng lợi trên chiến trường miền Nam.", correct: false },
        { text: "Bảng dữ kiện cho thấy miền Bắc chi viện to lớn cho chiến trường, đồng thời đạt được nhiều kết quả trong chống chiến tranh phá hoại của Mỹ.", correct: true }
      ]
    },

    { id: '3_49', lessonId: 'topic3', type: 'mcq', question: "Nội dung nào sau đây không phải là thành tựu của miền Bắc giai đoạn 1973-1975?", options: ["Khôi phục các cơ sở kinh tế, hệ thống thuỷ nông, giao thông vận tải.", "Chiến đấu chống chiến tranh phá hoại lần thứ hai của không quân Mỹ.", "Sản xuất nông nghiệp, công nghiệp có một số ngành vượt mức năm 1971.", "Tăng cường chi viện cho chiến trường miền Nam, Lào, Cam-pu-chia."], correctAnswer: 1 },
    { id: '3_50', lessonId: 'topic3', type: 'mcq', question: "Cuộc Tổng tiến công và nổi dậy Xuân 1975 trải qua 3 chiến dịch lớn là", options: ["Tây Nguyên, Huế - Đà Nẵng, Hồ Chí Minh.", "Huế, Tây Nguyên – Đà Nẵng, Hồ Chí Minh.", "Huế - Tây Nguyên, Đà Nẵng, Hồ Chí Minh.", "Đà Nẵng, Tây Nguyên, Hồ Chí Minh."], correctAnswer: 0 },
    { id: '3_51', lessonId: 'topic3', type: 'mcq', question: "Một trong những nét nổi bật về đường lối của Đảng Lao động Việt Nam trong cuộc kháng chiến chống Mỹ, cứu nước là", options: ["tiến hành đồng thời cách mạng xã hội chủ nghĩa và cách mạng dân tộc dân chủ nhân dân.", "thực hiện cách mạng dân tộc dân chủ nhân dân ở miền Bắc và cách mạng giải phóng dân tộc ở miền Nam.", "thực hiện cách mạng xã hội chủ nghĩa ở miền Nam.", "tiến hành cách mạng chủ nghĩa và dân tộc chủ nghĩa."], correctAnswer: 1 },
    { id: '3_52', lessonId: 'topic3', type: 'mcq', question: "Trong kháng chiến chống Mỹ, cứu nước, hậu phương miền Bắc đã có vai trò nào sau đây?", options: ["Tiền tuyến lớn, hậu phương lớn.", "Chi viện lập tức và đầy đủ mọi yêu cầu của miền Nam.", "Đáp ứng kịp thời các yêu cầu của cuộc chiến đấu ở hai miền.", "Trực tiếp sản xuất và bảo đảm mọi nhu cầu vũ khí cho chiến trường."], correctAnswer: 2 },
    { id: '3_53', lessonId: 'topic3', type: 'mcq', question: "Cuộc kháng chiến chống Mỹ, cứu nước của nhân dân Việt Nam giành thắng lợi gắn liền với", options: ["tính thần chiến đấu của của nhân dân Đông Nam Á.", "sự ủng hộ, giúp đỡ to lớn của Trung Quốc, Liên Xô.", "sự ủng hộ, giúp đỡ to lớn của nhân dân các nước Đông Nam Á.", "sự phối hợp chiến đấu của quân đội các nước Đông Nam Á."], correctAnswer: 1 },
    { id: '3_54', lessonId: 'topic3', type: 'mcq', question: "Nghệ thuật quân sự nổi bật và xuyên suốt trong cuộc kháng chiến chống Mỹ, cứu nước là", options: ["thực hiện vừa đánh, vừa đàm.", "tiến hành chiến tranh nhân dân.", "kết hợp quân sự với ngoại giao.", "chủ trương lấy ít địch nhiều."], correctAnswer: 1 },
    { id: '3_55', lessonId: 'topic3', type: 'mcq', question: "Trong cuộc chiến tranh ở Việt Nam, Mỹ đã lần lượt thực hiện các chiến lược chiến tranh là", options: ["cục bộ, đặc biệt, Việt Nam hoá chiến tranh.", "đặc biệt, cục bộ, Việt Nam hoá chiến tranh.", "đơn phương, cục bộ, Việt Nam hoá chiến tranh.", "đơn phương, đặc biệt, Việt Nam hoá chiến tranh."], correctAnswer: 1 },
    { id: '3_56', lessonId: 'topic3', type: 'mcq', question: "Trên chiến trường miền Nam Việt Nam, quân viễn chinh Mỹ đóng vai trò chủ lực trong giai đoạn nào sau đây?", options: ["1954-1960", "1969-1973.", "1968-1972.", "1965-1968."], correctAnswer: 3 },
    { id: '3_57', lessonId: 'topic3', type: 'mcq', question: "Bài học kinh nghiệm nào sau đây từ cuộc kháng chiến chống Mỹ, cứu nước có thể tiếp tục vận dụng hiệu quả trong công cuộc xây dựng đất nước hiện nay?", options: ["Kết hợp đấu tranh chính trị với bình vận, địch vận.", "Kết hợp sức mạnh dân tộc với sức mạnh thời đại.", "Kết hợp vừa đánh vừa đàm, vừa đàm vừa đánh.", "Kết hợp mặt trận chính diện và sau lưng địch."], correctAnswer: 1 },
    { id: '3_58', lessonId: 'topic3', type: 'mcq', question: "Cuộc chiến tranh bảo vệ Tổ quốc từ sau tháng 4-1975 diễn ra trong bối cảnh nào sau đây?", options: ["Chiến tranh lạnh ở giai đoạn đỉnh cao, quan hệ Mỹ - Trung căng thẳng.", "Xu thế đa cực đã xác lập, quan hệ Mỹ – Xô - Trung trở lại bình thường.", "Chiến tranh lạnh kết thúc, quan hệ giữa các nước lớn có nhiều biến động và ngày càng phức tạp.", "Xu thế hoà hoãn Đông – Tây tiếp tục diễn ra, quan hệ giữa các nước lớn có nhiều yếu tố phức tạp."], correctAnswer: 3 },
    { id: '3_59', lessonId: 'topic3', type: 'mcq', question: "Cuối năm 1978, Pôn Pốt đã huy động nhiều sư đoàn bộ binh", options: ["tiến đánh Tây Ninh, mở đường tiến sâu vào lãnh thổ Việt Nam", "tiến đánh Tây Nguyên, mở đường tiến sâu vào lãnh thổ Việt Nam.", "đánh chiếm đảo Phú Quốc, đảo Hòn Mê thuộc lãnh thổ Việt Nam.", "đánh chiếm đảo Thổ Chu và khu vực Đông Nam Bộ Việt Nam."], correctAnswer: 0 },
    { id: '3_60', lessonId: 'topic3', type: 'mcq', question: "Quân đội nhân dân Việt Nam đã hành động như thế nào trước cuộc tấn công của quân Pôn Pốt cuối năm 1978?", options: ["Mở các cuộc phản công và dừng lại ở biên giới Việt Nam - Cam-pu-chia.", "Tổ chức phản công, đánh bật lực lượng Pôn Pốt ra khỏi lãnh thổ.", "Đàm phán ngoại giao, lên án hành động xâm lược của Pôn Pốt.", "Tích cực đấu tranh chính trị và đấu tranh ngoại giao."], correctAnswer: 1 },
    { id: '3_61', lessonId: 'topic3', type: 'mcq', question: "Sự kiện nào sau đây diễn ra vào ngày 17-2-1979?", options: ["Trung Quốc lấn chiếm nhiều vùng đất đai ở khu vực biên giới phía đông bắc của Việt Nam.", "Trung Quốc điều động 23 sư đoàn cùng pháo binh, xe tăng, máy bay, tấn công vào lãnh thổ Việt Nam.", "Trung Quốc điều động 32 sư đoàn đồng loạt tấn công vào lãnh thổ Việt Nam, dọc biên giới phía Bắc", "Trung Quốc huy động quân đội tấn công dọc biên giới Việt Nam từ Hải Phòng đến Lai Châu."], correctAnswer: 2 },
    { id: '3_62', lessonId: 'topic3', type: 'mcq', question: "Nội dung nào sau đây không phản ánh đúng về cuộc chiến tranh bảo vệ biên giới phía Bắc (1979-1989)?", options: ["Nhiều trận chiến đã diễn ra quyết liệt ở Cao Bằng, Lạng Sơn, Lào Cai,...", "Toàn bộ lực lượng quân đội chính quy được huy động lên biên giới.", "Dư luận trong nước phản đối mạnh mẽ hành động xâm lược của Trung Quốc", "Quân dân sáu tỉnh biên giới phía Bắc đã đứng lên chiến đấu."], correctAnswer: 1 },
    { id: '3_63', lessonId: 'topic3', type: 'mcq', question: "Khi quân đội Trung Quốc tấn công lãnh thổ Việt Nam năm 1979, nhiều trận chiến đã diễn ra quyết liệt ở", options: ["Cao Bằng, Bắc Cạn, Điện Biên.", "Cao Bằng, Lạng Sơn, Lào Cai.", "Lào Cai, Quảng Ninh, Hải Phòng.", "Lào Cai, Lạng Sơn, Sơn La."], correctAnswer: 1 },
    
    // Câu 64: Đúng Sai (SSDĐ)
    {
      id: '3_64', lessonId: 'topic3', type: 'tf',
      question: "Trong cuộc tấn công của quân đội Trung Quốc vào các tỉnh phía Bắc Việt Nam năm 1979, các thị xã Cao Bằng, Lạng Sơn, Cam Đường, Lào Cai gần như bị huỷ diệt hoàn toàn. Tổng cộng có 320 xã, 735 trường học, 41 nông trường, 81 xí nghiệp, hầm mỏ và 38 làm trường bị tàn phá: 400 nghìn gia súc bị giết, bị cướp. Khoảng 50% trong tổng số 3,5 triệu người ở 6 tỉnh biên giới bị mất nhà cửa, tài sản và phương tiện sinh sống.",
      subQuestions: [
        { text: "Quân đội Trung Quốc đã phá huỷ toàn bộ công trình kinh tế, văn hoá ở miền Bắc Việt Nam.", correct: false },
        { text: "Quân đội Trung Quốc đã gây ra tình trạng hỗn loạn quy mô lớn trên toàn bộ miền Bắc Việt Nam.", correct: false },
        { text: "Nhiều đô thị ở các tỉnh biên giới phía bắc Việt Nam gần như bị huỷ diệt hoàn toàn trong cuộc tấn công của quân đội Trung Quốc.", correct: true },
        { text: "Quân đội Trung Quốc đã gây ra những thiệt hại nặng nề đối với các tỉnh biên giới phía bắc Việt Nam.", correct: true }
      ]
    },

    { id: '3_65', lessonId: 'topic3', type: 'mcq', question: "Trong giai đoạn 1984 - 1989, địa bàn nào sau đây tiếp tục là chiến trường ác liệt giữa quân đội Việt Nam và Trung Quốc?", options: ["Khu vực huyện Bát Xát, tỉnh Lào Cai.", "Một số huyện ở các tỉnh Lào Cai, Điện Biên.", "Khu vực biên giới thuộc huyện Vị Xuyên, tỉnh Cao Bằng.", "Khu vực biên giới thuộc huyện Vị Xuyên, tỉnh Hà Giang."], correctAnswer: 3 },
    { id: '3_66', lessonId: 'topic3', type: 'mcq', question: "Trong quá trình bảo vệ chủ quyền quốc gia ở Biển Đông, Việt Nam đã luôn kiên định con đường", options: ["bảo vệ vững chắc chủ quyền và lợi ích khu vực.", "đấu tranh bằng mọi biện pháp, không đàm phán.", "đấu tranh bằng các biện pháp phù hợp với luật pháp quốc tế.", "bảo vệ hoà bình, phù hợp với luật pháp khu vực và quốc tế,"], correctAnswer: 2 },
    { id: '3_67', lessonId: 'topic3', type: 'mcq', question: "Việt Nam đã làm gì khi Trung Quốc đưa giàn khoan Hải Dương-981 đến hoạt động trái phép trong vùng đặc quyền kinh tế của Việt Nam năm 2014?", options: ["Kêu gọi Trung Quốc và các nước trong khu vực kiềm chế, tiến đến đàm phán ngoại giao.", "Kêu gọi Trung Quốc tôn trọng luật pháp khu vực và quốc tế, đẩy mạnh đấu tranh quân sự.", "Tăng cường lực lượng trên toàn Biển Đông, khiến quân đội Trung Quốc chịu nhiều thiệt hại.", "Tăng cường lực lượng tại khu vực đặc quyền kinh tế, đồng thời tích cực đấu tranh ngoại giao."], correctAnswer: 3 },
    { id: '3_68', lessonId: 'topic3', type: 'mcq', question: "Nội dung nào sau đây là ý nghĩa lịch sử của cuộc đấu tranh bảo vệ Tổ quốc từ sau tháng 4-1975 đến nay?", options: ["Tạo điều kiện thuận lợi mở đầu công cuộc xây dựng chủ nghĩa xã hội ở Đông Nam Á.", "Bảo vệ vững chắc độc lập, chủ quyền, thống nhất và toàn vẹn lãnh thổ quốc gia.", "Góp phần bảo vệ hoà bình của tổ chức ASEAN và Cộng đồng ASEAN.", "Thể hiện tinh thần đoàn kết chiến đấu của các nước Đông Dương."], correctAnswer: 1 },
    { id: '3_69', lessonId: 'topic3', type: 'mcq', question: "Với thắng lợi của cuộc đấu tranh bảo vệ Tổ quốc ở biên giới Tây Nam, Việt Nam cũng đã", options: ["thể hiện tinh thần đoàn kết với tổ chức ASEAN.", "thể hiện tinh thần đoàn kết trong sáng với Trung Quốc.", "làm tròn nghĩa vụ quốc tế đối với nhân dân Lào và Cam-pu-chia.", "làm tròn nghĩa vụ quốc tế đối với nhân dân Cam-pu-chia."], correctAnswer: 3 },
    { id: '3_70', lessonId: 'topic3', type: 'mcq', question: "Việc khơi dậy và phát huy tinh thần yêu nước sẽ góp phần", options: ["tạo nên động lực to lớn đối với sự nghiệp xây dựng và bảo vệ đất nướ hiện nay.", "tạo ra mục tiêu về chính trị, xã hội của các tổ chức, đoàn thể trong xã hội hiện tại.", "đưa đến sự hình thành nhiều tổ chức mặt trận dân tộc có phạm vi rộng rãi.", "đưa đến sự phát triển nhanh chóng về sức mạnh giai cấp và thời đại."], correctAnswer: 0 },
    { id: '3_71', lessonId: 'topic3', type: 'mcq', question: "Một số bài học kinh nghiệm trong các cuộc kháng chiến bảo vệ Tổ quốc từ năm 1945 đến nay là", options: ["phát huy sức mạnh của công nhân; đoàn kết với giai cấp khác.", "phát huy tinh thần yêu nước; cùng cố, tăng cường khối đoàn kết dân tộc.", "phát huy sức mạnh của các đảng phái; tăng cường vai trò của các đoàn thể.", "đoàn kết với các nước xã hội chủ nghĩa; củng cố phe xã hội chủ nghĩa."], correctAnswer: 1 },
    { id: '3_72', lessonId: 'topic3', type: 'mcq', question: "Trong các cuộc kháng chiến bảo vệ Tổ quốc từ năm 1945 đến nay, khối đại đoàn kết dân tộc đóng vai trò", options: ["là động lực phấn đấu của mỗi cá nhân.", "là mục tiêu chiến lược của các chiến dịch.", "là nền tảng tạo nên sức mạnh tổng hợp.", "là động lực chủ yếu của các tổ chức, đoàn thể chính trị, xã hội."], correctAnswer: 2 },
    { id: '3_73', lessonId: 'topic3', type: 'mcq', question: "Trong thời kì mới, việc cùng cố, tăng cường khối đại đoàn kết dân tộc sẽ góp phần", options: ["phát huy sức mạnh giai cấp, bảo vệ quyền lợi công dân.", "ổn định xã hội, phát huy sức mạnh của toàn dân.", "ổn định xã hội, phát huy quyền làm chủ cá nhân.", "phát huy nhanh chóng các giá trị di sản văn hoá."], correctAnswer: 1 },
    { id: '3_74', lessonId: 'topic3', type: 'mcq', question: "Nội dung nào sau đây là biểu hiện của bài học kết hợp sức mạnh dân tộc với sức mạnh thời đại?", options: ["Áp dụng những đặc điểm của văn hoá toàn cầu.", "Học tập mô hình văn hoá của các nước đang phát triển trên thế giới.", "Duy trì bản sắc văn hoá dân tộc, chống lại sự xâm nhập của văn hoá ngoại lai.", "Tranh thủ, tận dụng những xu thế mới từ bên ngoài."], correctAnswer: 3 },
    { id: '3_75', lessonId: 'topic3', type: 'mcq', question: "Nghệ thuật quân sự trong các cuộc kháng chiến bảo vệ Tổ quốc từ năm 1945 vẫn có giá trị trong xây dựng nền quốc phòng toàn dân hiện nay là", options: ["kết hợp chặt chẽ ba thứ quân (bộ đội chủ lực, bộ đội địa phương, dân quân du kích).", "kết hợp lực lượng chính quy và địa phương, lực lượng toàn dân với lực lượng du kích.", "kết hợp chặt chẽ hai đội quân (bộ đội chủ lực, bộ đội chính quy).", "kết hợp giữa mặt trận chính diện và mặt trận hậu phương."], correctAnswer: 0 },
    
    // Câu 76: Đúng Sai (SSSD)
    {
      id: '3_76', lessonId: 'topic3', type: 'tf',
      question: "\"Ngày nay, trước cuộc đấu tranh của nhân dân thế giới vì hoà bình, độc lập dân tộc, dân chủ và tiến bộ xã hội, trước sự phát triển vũ bão của cuộc cách mạng khoa học và công nghệ hiện đại và quá trình quốc tế hoá mạnh mẽ nền kinh tế thể giới, càng cần phải kết hợp chặt chẽ yếu tố dân tộc với yếu tố quốc tế, yếu tố truyền thống với yếu tố hiện đại để đưa đất nước tiến lên\".\n(Đảng Cộng sản Việt Nam, Cương lĩnh xây dựng đất nước trong thời kì quá độ lên chủ nghĩa xã hội (năm 1991), trích trong: Đảng Cộng sản Việt Nam, Văn kiện Đại hội đại biểu toàn quốc thời kì Đổi mới, NXB Chính trị Quốc gia, Hà Nội, 2010, tr.407)",
      subQuestions: [
        { text: "Quá trình toàn cầu hoá đang diễn ra trên mọi lĩnh vực của đời sống xã hội.", correct: false },
        { text: "Cần kết hợp kinh tế trong nước với kinh tế thế giới trong quá trình phát triển.", correct: false },
        { text: "Yếu tố dân tộc và yếu tố quốc tế sẽ đóng vai trò quyết định sự phát triển của đất nước.", correct: false },
        { text: "Trong thời đại ngày nay, càng cần phải kết hợp giữa yếu tố dân tộc với yếu tố quốc tế.", correct: true }
      ]
    },

    // ================= CHỦ ĐỀ 4: CÔNG CUỘC ĐỔI MỚI (1986 - NAY) =================
    { id: '4_1', lessonId: 'topic4', type: 'mcq', question: "Công cuộc Đổi mới ở Việt Nam là", options: ["quá trình cải cách toàn diện trên nhiều lĩnh vực, chủ yếu là chính trị.", "công cuộc cải tổ chính trị do Chính phủ Việt Nam khởi xướng, giám sát.", "công cuộc cải tổ về chính sách đối nội và đối ngoại của các tổ chức xã hội.", "quá trình cải cách toàn diện trên nhiều lĩnh vực, trọng tâm là kinh tế."], correctAnswer: 3 },
    
    // Câu 2: Đúng Sai (DDSD)
    {
      id: '4_2', lessonId: 'topic4', type: 'tf',
      question: "“Chỉ có đổi mới thì mới thấy đúng và thấy hết sự thật, thấy những nhân tố mới để phát huy, những sai lầm để sửa chữa,... Muốn thể phải đấu tranh chống cải cũ, chống bảo thủ trì trệ, chống giáo điều rập khuôn, chồng chủ quan nóng vội, chống tha hoa biến chất, chống những thói quen lỗi thời, dai dẳng\".\n(Diễn văn khai mạc Đại hội đại biểu toàn quốc lần thứ VI của Đảng Cộng sản Việt Nam, trích trong: Văn kiện Đảng, Toàn tập, Tập 47, NXB Chính trị Quốc gia, Hà Nội, 2006, tr.690)",
      subQuestions: [
        { text: "Đổi mới đất nước là yêu cầu tất yếu trong quá trình phát triển.", correct: true },
        { text: "Một trong những biểu hiện của đổi mới là chống giáo điều rập khuôn.", correct: true },
        { text: "Công cuộc Đổi mới thành công để lại nhiều bài học kinh nghiệm quý báu.", correct: false },
        { text: "Nếu không tiến hành đổi mới sẽ không thể thấy đúng và thấy hết sự thật.", correct: true }
      ]
    },

    { id: '4_3', lessonId: 'topic4', type: 'mcq', question: "Một trong những nội dung chính của đường lối đổi mới ở Việt Nam giai đoạn 1986-1995 là", options: ["đẩy mạnh công nghiệp hoá, hiện đại hoá đất nước, xây dựng và phát triển kinh tế tư nhân.", "xây dựng Nhà nước pháp quyền Việt Nam của nhân dân, do nhân dân, vì nhân dân.", "xây dựng và phát triển nền kinh tế thị trường định hướng xã hội chủ nghĩa gắn với phát triển văn hoá.", "đa phương hoá, đa dạng hoá các quan hệ quốc tế, chủ động hội nhập kinh tế khu vực và thế giới."], correctAnswer: 1 },
    
    // Câu 4: Đúng Sai (SDSD)
    {
      id: '4_4', lessonId: 'topic4', type: 'tf',
      question: "\"Đổi mới không phải là thay đổi mục tiêu xã hội chủ nghĩa mà là làm cho mục tiêu ấy được thực hiện có hiệu quả bằng những quan niệm đúng đắn về chủ nghĩa xã hội, những hình thức, bước đi và biện pháp thích hợp\".\n(Đảng Cộng sản Việt Nam, Nghị quyết Hội nghị lần thứ 6 Ban Chấp hành Trung ương Đảng (khóa VI), ngày 29-3-1989, trích trong: Văn kiện Đàng, Toàn tập, Tập 49, NXB Chính trị Quốc gia, Hà Nội, 2006, tr.968)",
      subQuestions: [
        { text: "Đổi mới cần gắn liền với điều chỉnh mục tiêu xã hội chủ nghĩa.", correct: false },
        { text: "Đổi mới để thực hiện có hiệu quả mục tiêu đi lên chủ nghĩa xã hội.", correct: true },
        { text: "Công cuộc Đổi mới để lại những bài học kinh nghiệm quý giá.", correct: false },
        { text: "Xây dựng chủ nghĩa xã hội bằng những bước đi và biện pháp phù hợp.", correct: true }
      ]
    },

    { id: '4_5', lessonId: 'topic4', type: 'mcq', question: "Trong giai đoạn 1986 - 1995, nội dung chính của đường lối đổi mới về kinh tế ở Việt Nam là", options: ["đẩy mạnh công nghiệp hoá, hiện đại hoá đất nước.", "đổi mới cơ chế quản lí kinh tế, xoá bỏ cơ chế tập trung quan liêu, bao cấp.", "xây dựng và phát triển nền kinh tế thị trường định hướng xã hội chủ nghĩa.", "tích cực hội nhập ngày càng sâu rộng vào kinh tế khu vực và kinh tế thế giới."], correctAnswer: 1 },
    { id: '4_6', lessonId: 'topic4', type: 'mcq', question: "Nội dung cơ bản về chính trị của đường lối đổi mới trong giai đoạn 1986-1995 đổi mới ở Việt Nam là", options: ["đổi mới nhưng không thay đổi quan niệm về chủ nghĩa xã hội.", "đổi mới nhưng không thay đổi mục tiêu xã hội chủ nghĩa.", "chỉ tiến hành đổi mới kinh tế, không đổi mới chính trị.", "từng bước xoá bỏ cơ chế quản lí kinh tế cũ."], correctAnswer: 1 },
    { id: '4_7', lessonId: 'topic4', type: 'mcq', question: "Chủ trương đây mạnh công nghiệp hoá, hiện đại hoá được Đảng Cộng sản Việt Nam đề ra từ", options: ["năm 1994.", "năm 1995.", "năm 1996.", "năm 1997."], correctAnswer: 2 },
    
    // Câu 8: Đúng Sai (SDSS)
    {
      id: '4_8', lessonId: 'topic4', type: 'tf',
      question: "\"Mục tiêu của công nghiệp hoá, hiện đại hóa là xây dựng nước ta thành một nước công nghiệp có cơ sở vật chất kĩ thuật hiện đại, có cơ cấu kinh tế hợp lí, quan hệ sản xuất tiến bộ, phù hợp với trình độ phát triển của lực lượng sản xuất, đời sống vật chất tinh thần cao, quốc phòng, an ninh vững chắc, dân giàu, nước mạnh, xã hội công bằng, văn minh\".\n(Đảng Cộng sản Việt Nam, Văn kiện Đại hội đại biểu toàn quốc lần thứ VIII (1996), NXB Chính trị Quốc gia, Hà Nội, 2000, tr.80)",
      subQuestions: [
        { text: "Mục tiêu của công nghiệp hoá, hiện đại hoá là xây dựng cơ cấu kinh tế Việt Nam ngày càng hiện đại.", correct: false },
        { text: "Mục tiêu của công nghiệp hoá, hiện đại hoá là đưa Việt Nam trở thành một nước công nghiệp.", correct: true },
        { text: "Cơ cấu kinh tế hợp lí và hiện đại là điều kiện tiên quyết của công nghiệp hoá, hiện đại hoá ở Việt Nam.", correct: false },
        { text: "Trình độ của quan hệ sản xuất sẽ quyết định sự phát triển của lực lượng sản xuất và cơ sở vật chất – kĩ thuật.", correct: false }
      ]
    },

    { id: '4_9', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây là một trong những nội dung cơ bản của đường lỗi công nghiệp hoá, hiện đại hoá ở Việt Nam giai đoạn 1996-2006?", options: ["Ưu tiên phát triển công nghiệp nặng.", "Coi trọng công nghiệp hoá, hiện đại hoá nông nghiệp, nông thôn.", "Đẩy mạnh Chương trình mục tiêu quốc gia về xây dựng nông thôn mới.", "Phát triển các làng nghề thủ công truyền thống và trung tâm công nghiệp."], correctAnswer: 1 },
    { id: '4_10', lessonId: 'topic4', type: 'mcq', question: "Đường lối đổi mới kinh tế của Đảng Cộng sản Việt Nam giai đoạn 1996 - 2006 không đề cập nội dung nào sau đây?", options: ["Phát triển nền kinh tế thị trường định hướng xã hội chủ nghĩa.", "Chuyển dịch cơ cấu kinh tế theo hướng công nghiệp hoá, hiện đại hoá.", "Tích cực đổi mới mô hình tăng trưởng và cơ cấu lại nền kinh tế.", "Gắn tăng trưởng kinh tế với thực hiện tiến bộ và công bằng xã hội."], correctAnswer: 2 },
    { id: '4_11', lessonId: 'topic4', type: 'mcq', question: "Một trong những nhiệm vụ trung tâm của công cuộc Đổi mới ở Việt Nam giai đoạn 1996-2006 là", options: ["đổi mới cơ chế quản lí kinh tế, cải cách hệ thống giá, chống lạm phát.", "đổi mới chính sách văn hoá - xã hội, ưu tiên phát triển y tế, giáo dục.", "đổi mới hệ thống chính trị, đẩy mạnh xây dựng và chỉnh đốn Đảng.", "đẩy mạnh công nghiệp hoá, hiện đại hoá và hội nhập kinh tế quốc tế."], correctAnswer: 3 },
    { id: '4_12', lessonId: 'topic4', type: 'mcq', question: "Nội dung đường lối đổi mới của Đảng Cộng sản Việt Nam từ năm 2006 đến nay là", options: ["hoàn chỉnh toàn bộ quan điểm, đường lối đối ngoại và hội nhập kinh tế quốc tế ở Việt Nam.", "phát triển nhận thức về chủ nghĩa xã hội và con đường đi lên chủ nghĩa xã hội ở Việt Nam.", "khắc phục khủng hoảng nhận thức về đường lối cách mạng xã hội chủ nghĩa ở Việt Nam.", "thực hiện thành công công cuộc xoá đói giảm nghèo và đưa Việt Nam trở thành một nước công nghiệp."], correctAnswer: 1 },
    
    // Câu 13: Đúng Sai (DDSD)
    {
      id: '4_13', lessonId: 'topic4', type: 'tf',
      question: "“Nền kinh tế thị trường định hướng xã hội chủ nghĩa ở nước ta là nền kinh hàng hoa nhiều thành phần vận hành theo cơ chế thị trường có sự quản lí của M mước đưới sự lãnh đạo của Đảng Cộng sản. Đây là một hình thái kinh tế thị trường vừa tuân theo những quy luật của kinh tế thị trường, vừa đưa trên cơ sở và được dẫn dắt, chi phối bởi các nguyên tắc và bản chất của chủ nghĩa xã hội\".\n(Đảng Cộng sản Việt Nam, Văn kiện Đại hội đại biểu toàn quốc lần thứ XI (201) NXB Chính trị Quốc gia, Hà Nội, 2011, tr.204-205",
      subQuestions: [
        { text: "Nền kinh tế ở Việt Nam vận hành theo cơ chế thị trường, có sự quản lí của Nhà nước.", correct: true },
        { text: "Nền kinh tế Việt Nam có nhiều thành phần khác nhau, vận hành theo cơ chế thị trường có sự quản lí của Nhà nước.", correct: true },
        { text: "Trong nền kinh tế thị trường định hướng xã hội chủ nghĩa, không có sự tồn tại của thành phần kinh tế tư nhân.", correct: false },
        { text: "Kinh tế thị trường ở Việt Nam có sự chi phối bởi các nguyên tắc của chủ nghĩa xã hội.", correct: true }
      ]
    },

    // Câu 14: Đúng Sai (SĐĐS)
    {
      id: '4_14', lessonId: 'topic4', type: 'tf',
      question: "\"Quá trình chuyển đổi sang nền kinh tế thị trường ở Việt Nam đã không gây xáo trộn về xã hội, đổ vỡ về chính trị như các cuộc cải tổ, cải cách ở các mước xả hội chủ nghĩa Đông Âu và Liên Xô trước đây. Con đường phát triển hợp quy luật đã giúp Việt Nam giảm nhanh được tình trạng nghèo đói, bước đầu xây dựng nền kinh tế công nghiệp hoá, đạt được tốc độ tăng trưởng kinh tế cao đi đôi với sự công bằng tương đối trong xã hội\".\n(Nguyễn Ngọc Mão (Chủ biên), Lịch sử Việt Nam, Tập 15, NXB Khoa học xã hội, Hà Nội, 2017, tr-422)",
      subQuestions: [
        { text: "Việt Nam liên tục đạt được tốc độ tăng trưởng cao và thành công trong công cuộc xoá đói giảm nghèo.", correct: false },
        { text: "Quá trình chuyển đổi sang nền kinh tế thị trường ở Việt Nam không gây ra những biến động lớn về chính trị, xã hội.", correct: true },
        { text: "Quá trình phát triển ở Việt Nam nhìn chung có sự hài hoà giữa tăng trưởng kinh tế và công bằng xã hội.", correct: true },
        { text: "Nền kinh tế công nghiệp ở Việt Nam đạt được tốc độ tăng trưởng rất cao gắn liền với công bằng xã hội.", correct: false }
      ]
    },

    { id: '4_15', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây là chủ trương chung trong đường lối đổi mới của Đảng Cộng sản Việt Nam từ năm 2006 đến nay?", options: ["Xoá bỏ về cơ bản cơ chế tập trung quan liêu, bao cấp, kế hoạch hoá.", "Tiếp tục đẩy mạnh công nghiệp hoá, hiện đại hoá, hội nhập quốc tế sâu rộng.", "Xây dựng thành phần kinh tế tư nhân giữ vai trò then chốt và chủ lực.", "Phát triển nền kinh tế kế hoạch hoá, kinh tế tư nhân là động lực cơ bản."], correctAnswer: 1 },
    { id: '4_16', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây là đường lối đổi mới ở Việt Nam từ năm 2006 đến nay về mặt chính trị?", options: ["Đổi mới cơ chế quản lí cấp cơ sở, chấm dứt tình trạng tham nhũng.", "Bổ sung, hoàn chỉnh quan niệm về chủ nghĩa xã hội.", "Đẩy mạnh xây dựng, chỉnh đốn Đảng.", "Xây dựng nhà nước pháp trị."], correctAnswer: 2 },
    { id: '4_17', lessonId: 'topic4', type: 'mcq', question: "Đường lối đổi mới ở Việt Nam từ năm 1986 đến nay chủ yếu được bổ sung, phát triển qua", options: ["kết luận của Ban Chấp hành Trung ương Đảng Cộng sản Việt Nam.", "thông báo của Ban Chấp hành Trung ương Đảng Cộng sản Việt Nam.", "các hội nghị định kì của Ban Chấp hành Trung ương Đảng Cộng sản Việt Nam.", "các kỳ Đại hội đại biểu toàn quốc của Đảng Cộng sản Việt Nam."], correctAnswer: 3 },
    { id: '4_18', lessonId: 'topic4', type: 'mcq', question: "Một trong những chủ trương nhất quán trong đường lối đổi mới của Đảng Cộng sản Việt Nam từ năm 1986 đến nay là", options: ["xây dựng nhà nước pháp quyền.", "xây dựng nhà nước pháp trị.", "phát triển kinh tế gắn liền với ổn định văn hoá.", "xây dựng nền văn hoá dân tộc ngày càng hiện đại."], correctAnswer: 0 },
    { id: '4_19', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây được thực hiện xuyên suốt trong đường lối đổi mới của Đảng Cộng sản Việt Nam từ năm 1986 đến nay?", options: ["Xây dựng nền kinh tế pháp quyền của nhân dân, do nhân dân, vì nhân dân.", "Phát triển kinh tế tư nhân thành yếu tố vai trò chủ lực trong nền kinh tế.", "Xây dựng nền kinh tế thị trường tiến lên chủ nghĩa xã hội.", "Phát triển kinh tế nhiều thành phần."], correctAnswer: 3 },
    { id: '4_20', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây là một trong những thành tựu cơ bản của đổi mới chính trị ở Việt Nam trong thời kì Đổi mới từ năm 1986 đến nay?", options: ["Hoàn chỉnh hệ thống lí luận về đường lối đổi mới.", "Hình thành hệ thống quan điểm lí luận về đường lối đổi mới.", "Phát triển thành công học thuyết mới về chủ nghĩa xã hội.", "Hoàn thiện quan điểm lí luận mới về chiến lược đổi mới."], correctAnswer: 1 },
    
    // Câu 21: Đúng Sai (SDDS)
    {
      id: '4_21', lessonId: 'topic4', type: 'tf',
      question: "\"Xã hội xã hội chủ nghĩa mà nhân dân ta xây dựng là một xã hội: Dân giàu, nước mạnh, dân chủ, công bằng, văn minh; do nhân dân làm chủ; có nền kinh tế phát triển cao dựa trên lực lượng sản xuất hiện đại và quan hệ sản xuất tiến bộ phi hợp; có nền văn hoá tiên tiến, đậm đà bản sắc dân tộc, con người có cuộc sống ẩm no, tự do, hạnh phúc, có điều kiện phát triển toàn diện; các dân tộc trong cộng đồng Việt Nam bình đẳng, đoàn kết, tôn trọng và giúp nhau cùng phát triển; có Nhà nước pháp quyền xã hội chủ nghĩa của nhân dân, do nhân dân, vì nhân dân do Đảng Cộng sản lãnh đạo; có quan hệ hữu nghị và hợp tác với các nước trên thế giới\".\n(Đảng Cộng sản Việt Nam, Cương lĩnh xây dựng đất nước trong thời kì quả độ lên chủ nghĩa xã hội (bổ sung, phát triển năm 2011), trích trong: Văn kiện Đảng thời kì Đổi mới và hội nhập, NXB Chính trị Quốc gia, Hà Nội, 2013, tr. 735)",
      subQuestions: [
        { text: "Cương lĩnh hướng đến xây dựng xã hội có nền văn hoá hiện đại, cuộc sống tự do.", correct: false },
        { text: "Cương lĩnh có mục tiêu xây dựng xã hội có quan hệ tốt đẹp với các nước.", correct: true },
        { text: "Cương lĩnh có mục tiêu xây dựng Nhà nước pháp quyền xã hội chủ nghĩa.", correct: true },
        { text: "Cương lĩnh hướng đến xây dựng một cộng đồng bình đẳng về giai cấp, dân tộc.", correct: false }
      ]
    },

    { id: '4_22', lessonId: 'topic4', type: 'mcq', question: "Trong công cuộc Đổi mới, nền dân chủ xã hội chủ nghĩa ở Việt Nam được phát huy và ngày càng mở rộng là thành tựu trên lĩnh vực", options: ["chính trị.", "kinh tế.", "văn hoá - xã hội.", "đối ngoại."], correctAnswer: 0 },
    { id: '4_23', lessonId: 'topic4', type: 'mcq', question: "Một trong những thành tựu nổi bật của thực tiễn quá trình đổi mới chính trị ở Việt Nam là", options: ["hình thành hệ thống lí luận về chủ nghĩa xã hội và con đường đi lên chủ nghĩa xã hội.", "vai trò của Mặt trận Tổ quốc và các đoàn thể chính trị – xã hội được chú trọng phát huy.", "từng bước hình thành và phát triển mô hình nhà nước định hướng xã hội chủ nghĩa.", "hoàn thành việc sáp nhập hệ thống chính quyền và đoàn thể các cấp ở các địa phương."], correctAnswer: 1 },
    
    // Câu 24: Đúng Sai (SDDS)
    {
      id: '4_24', lessonId: 'topic4', type: 'tf',
      question: "“Theo nhận thức của chúng ta, kinh tế thị trường định hướng xã hội chủ nghĩa là nền kinh tế thị trường hiện đại, hội nhập quốc tế, vận hành đầy đủ, đồng bộ theo các quy luật của kinh tế thị trường, có sự quản lí của nhà nước pháp quyền xã hội chủ nghĩa, do Đảng Cộng sản Việt Nam lãnh đạo; bảo đảm định hướng xã hội chủ nghĩa, nhằm mục tiêu \"dân giàu, nước mạnh, dân chủ, công bằng, văn minh\"...\".\n(Nguyễn Phú Trọng, Một số vấn đề lí luận và thực tiễn về chủ nghĩa xã hội và con đường đi lên chủ nghĩa xã hội ở Việt Nam, NXB Chính trị Quốc gia Sự thật, Hà Nội, 2022, tr.25-26)",
      subQuestions: [
        { text: "Kinh tế thị trường là nền kinh tế kế hoạch hoá tập trung.", correct: false },
        { text: "Kinh tế thị trường định hướng xã hội chủ nghĩa là tất yếu và tiên tiến trên thế giới.", correct: true },
        { text: "Nền kinh tế thị trường định hướng xã hội chủ nghĩa có sự quản lí của nhà nước pháp quyền xã hội chủ nghĩa.", correct: true },
        { text: "Phát triển nền kinh tế thị trường định hướng xã hội chủ nghĩa cần hướng đến mục tiêu “dân giàu, nước mạnh, dân chủ, công bằng, văn minh\".", correct: false }
      ]
    },

    { id: '4_25', lessonId: 'topic4', type: 'mcq', question: "Năm 2008, Việt Nam đã đạt được thành tựu nào sau đây?", options: ["Thực hiện thành công công nghiệp hoá.", "Trở thành nước công nghiệp mới.", "Ra khỏi nhóm nước có thu nhập thấp.", "Bình thường hoá quan hệ với Mỹ."], correctAnswer: 2 },
    { id: '4_26', lessonId: 'topic4', type: 'mcq', question: "Một trong những thành tựu lớn của công cuộc Đổi mới ở Việt Nam là", options: ["từng bước hình thành và hoàn thiện hệ thống chính quyền cơ sở ở các địa phương.", "từng bước hình thành và phát triển nền kinh tế thị trường định hướng xã hội chủ nghĩa.", "hoàn thành mục tiêu xoá đói, giảm nghèo ở các địa phương vùng sâu, vùng xa.", "xây dựng thành công nên văn hoá tiên tiến, đậm đà bản sắc dân tộc."], correctAnswer: 2 },
    
    // Câu 27: Đúng Sai (DDSS)
    {
      id: '4_27', lessonId: 'topic4', type: 'tf',
      question: "Tỉ trọng nông, lâm, ngư nghiệp trong GDP của Việt Nam đã giảm từ 38,7% năm 1990 xuống còn 27,2% năm 1995, 24,3% năm 2000, chỉ số đó trong công nghiệp và xây dựng từ 22,7% năm 1990 tăng lên 28,8% năm 1995 và lên 36,6% năm 2000, dịch vụ từ 38,6% năm 1990 tăng lên 44,0% năm 1995 và ở mức 39,1% năm 2000.",
      subQuestions: [
        { text: "Sự chuyển dịch cơ cấu kinh tế giai đoạn 1990 - 2000 nhìn chung phù hợp với xu hướng công nghiệp hoá, hiện đại hoá.", correct: true },
        { text: "Tỉ trọng công nghiệp và xây dựng trong GDP của Việt Nam từ năm 1990 đến năm 2000 ngày càng gia tăng.", correct: true },
        { text: "Tỉ trọng nông, lâm, ngư nghiệp trong GDP giai đoạn 1990 - 2000 cho thấy Việt Nam về cơ bản đã hoàn thành công nghiệp hoá.", correct: false },
        { text: "Trong giai đoạn 1990-2000, GDP của Việt Nam liên tục tăng nhanh và có sự thay đổi tỉ trọng theo hướng gia tăng dịch vụ, thương mại", correct: false }
      ]
    },

    { id: '4_28', lessonId: 'topic4', type: 'mcq', question: "Cơ cấu các ngành kinh tế của Việt Nam năm 2020 là", options: ["nông nghiệp – công nghiệp và xây dựng – dịch vụ và thương mại.", "công nghiệp nhẹ và khai thác khoáng sản  nông nghiệp - dịch vụ.", "dịch vụ – công nghiệp và xây dựng – nông nghiệp, lâm nghiệp và thuỷ sản.", "công nghiệp, xây dựng và khai thác khoáng sản - thương mại - dịch vụ."], correctAnswer: 2 },
    { id: '4_29', lessonId: 'topic4', type: 'mcq', question: "Thành tựu của công cuộc Đổi mới ở Việt Nam về xã hội thể hiện trên những mặt chủ yếu nào sau đây?", options: ["Chăm sóc sức khoẻ, thực hiện an sinh xã hội, xoá bỏ hoàn toàn đói nghèo.", "Chính sách việc làm, xoá đói giảm nghèo, chăm sóc sức khoẻ nhân dân.", "Giải quyết việc làm, xoá bỏ đói nghèo, xây dựng chính sách an ninh xã hội.", "Xoá đói giảm nghèo, chăm sóc sức khoẻ, thực hiện an ninh xã hội."], correctAnswer: 3 },
    { id: '4_30', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây không phải là thành tựu của công cuộc Đổi mới ở Việt Nam trên lĩnh vực văn hoá?", options: ["Nền văn hoá tiên tiến, đậm đà bản sắc dân tộc được chú trọng xây dựng và phát triển.", "Giao lưu, hợp tác và hội nhập quốc tế về văn hoá ngày càng được mở rộng.", "Bảo tồn được nguyên vẹn giá trị văn hoá vật thể trên phạm vi cả nước.", "Các lĩnh vực, loại hình, sản phẩm văn hoá phát triển phong phú, đa dạng."], correctAnswer: 2 },
    { id: '4_31', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây phản ánh đúng về quá trình hội nhập quốc tế của Việt Nam?", options: ["Diễn ra trong bối cảnh kinh tế – xã hội Việt Nam đang khủng hoảng sâu sắc.", "Diễn ra chậm chạp do những khó khăn, cản trở tác động từ bên ngoài.", "Diễn ra từng bước, từ hội nhập kinh tế quốc tế đến hội nhập toàn diện, sâu rộng.", "Diễn ra từng bước, từ hội nhập văn hoá đến hội nhập kinh tế, chính trị, xã hội."], correctAnswer: 2 },
    { id: '4_32', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây phản ánh đúng thành tựu của hội nhập quốc tế về văn hoá trong thời kì Đổi mới ở Việt Nam?", options: ["Đời sống văn hoá của người dân được cải thiện.", "Kí kết các thoả thuận, điều ước quốc tế có nội dung văn hoá.", "Kế thừa, phát huy các giá trị văn hoá truyền thống của dân tộc.", "Bảo tồn, phát huy các di sản văn hoá của dân tộc."], correctAnswer: 1 },
    
    // Câu 33: Đúng Sai (DDSS)
    {
      id: '4_33', lessonId: 'topic4', type: 'tf',
      question: "\"... Chúng ta đã mở rộng hợp tác về chính trị, quốc phòng, an ninh và các lĩnh vực khác; từng bước khẳng định được hình ảnh và vị thế của một quốc gia tích cực và có trách nhiệm; tăng cường sự hiểu biết của cộng đồng quốc tế về văn hoả, con người và đất nước Việt Nam, đóng góp tích cực cho việc duy trì, bảo vệ nền hoà bình chung thông qua các cơ chế, diễn đàn an ninh quốc tế và khu vực, thông qua xây dựng các chuẩn mực, quy tắc ứng xử chung quốc tế và khu vực\".\n(Vũ Văn Phúc, Hội nhập kinh tế quốc tế 30 năm nhìn lại, in trong: Hội nhập kinh tế quốc tế 30 năm nhìn lại, NXB Chính trị Quốc gia, Hà Nội, 2015, tr. 16)",
      subQuestions: [
        { text: "Việt Nam đã đạt được nhiều thành công trong lĩnh vực hội nhập kinh tế quốc tế.", correct: true },
        { text: "Hình ảnh, vị thế của Việt Nam được nâng cao trong quá trình hội nhập.", correct: true },
        { text: "Quá trình hội nhập quốc tế đã giúp cộng đồng thế giới hiểu đầy đủ về Việt Nam.", correct: false },
        { text: "Muốn hội nhập quốc tế, Việt Nam cần tự xây dựng các chuẩn mực, quy tắc ứng xử.", correct: false }
      ]
    },

    { id: '4_34', lessonId: 'topic4', type: 'mcq', question: "“Việt Nam là một câu chuyện phát triển thành công. Những cải cách kinh tế từ năm 1986, kết hợp với những xu hướng toàn cầu thuận lợi đã nhanh chóng giúp Việt Nam phát triển từ một trong những quốc gia nghèo nhất trên thế giới trở thành quốc gia thu nhập trung bình thấp chỉ trong vòng một thế hệ\". (Ngân hàng Thế giới, Tổng quan về Việt Nam). Đoạn trích phản ánh điều gì?", options: ["Việt Nam đã nhanh chóng trở thành một nước phát triển.", "Công cuộc Đổi mới ở Việt Nam đã thành công trọn vẹn.", "Việt Nam đã thoát nghèo, trở thành nước công nghiệp phát triển.", "Việt Nam có sự phát triển nhanh chóng trong công cuộc Đổi mới."], correctAnswer: 3 },
    { id: '4_35', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây thể hiện đúng về thành tựu của công cuộc Đổi mới ở Việt Nam?", options: ["Xoá bỏ tình trạng đói nghèo và tình trạng chênh lệch giàu nghèo trong đời sống xã hội.", "Đạt được nhiều thành tựu về chính trị, kinh tế, xã hội, văn hoá, hội nhập quốc tế....", "Xoá bỏ tình trạng người bóc lột người và nền kinh tế bao cấp.", "Đạt được thành tựu lớn và thay đổi cơ bản trạng thái văn hoá."], correctAnswer: 1 },
    { id: '4_36', lessonId: 'topic4', type: 'mcq', question: "Một trong những thành tựu quan trọng nhất của công cuộc Đổi mới ở Việt Nam là", options: ["đưa đất nước trở thành nước đang phát triển có thu nhập cao.", "đưa đất nước trở thành nước phát triển có thu nhập trung bình.", "đưa đất nước vượt qua khủng hoảng về văn hoá – xã hội.", "đưa đất nước vượt qua khủng hoảng về kinh tế – xã hội."], correctAnswer: 3 },
    
    // Câu 37: Đúng Sai (DDSS)
    {
      id: '4_37', lessonId: 'topic4', type: 'tf',
      question: "\"... Đường lối đổi mới đúng đắn của Đảng Cộng sản Việt Nam; cơ chế, chính sách đổi mới phù hợp của Nhà nước Cộng hoà xã hội chủ nghĩa Việt Nam; ý chí kiên cường, sáng tạo, tính năng động và sự nỗ lực phấn đấu vươn lên không cảm chịu nghèo khó của nhân dân Việt Nam. Các nguyên nhân này được đặt trong thế thống nhất hữu cơ, tạo nên những thành tựu to lớn và rất quan trọng của sự nghiệp Đổi mới\".\n(Đỗ Hoài Nam, Công cuộc đổi mới toàn diện đất nước của Việt Nam, trích trong: Việt Nam trong thế kỉ XX, Tập 1, NXB Chính trị Quốc gia, Hà Nội, 2001, tr.355)",
      subQuestions: [
        { text: "Đường lối của Đảng Cộng sản Việt Nam, chính sách của Nhà nước và nỗ lực của nhân dân là những nguyên nhân cơ bản đưa đến thành tựu của công cuộc Đổi mới ở Việt Nam.", correct: true },
        { text: "Sự nghiệp Đổi mới ở Việt Nam gắn liền với ý chí kiên cường, sáng tạo, sự năng động và nỗ lực của các tầng lớp nhân dân.", correct: true },
        { text: "Mọi cơ chế, chính sách do Nhà nước Việt Nam đề ra trong sự nghiệp Đổi mới là đúng đắn và phù hợp.", correct: false },
        { text: "Cơ chế do Nhà nước Việt Nam để ra phù hợp với mong muốn của mọi người dân trên cả nước.", correct: false }
      ]
    },

    // Câu 38: Đúng Sai (ÐÐSS)
    {
      id: '4_38', lessonId: 'topic4', type: 'tf',
      question: "“Đổi mới ở Việt Nam là quá trình thử nghiệm, trong quá trình đó cải mới và cải cũ xen kẽ nhau, cái cũ không mất đi ngay mà lùi dần, có lúc, có nơi còn chiếm ưu thế hơn so với cái mới, nhưng xu hướng chung là cải mới dần được khẳng định và đưa tới thành công\".\n(Nguyễn Duy Quý, Hai mươi năm đổi mới thành tựu và những vẫn đề đặt ra, trích trong: Việt Nam 20 năm đổi mới, NXB Chính trị Quốc gia, Hà Nội, 2006, tr.581)",
      subQuestions: [
        { text: "Xu hướng chung của đổi mới ở Việt Nam là cái mới từng bước được khẳng định.", correct: true },
        { text: "Quá trình đổi mới ở Việt Nam có sự đan xen giữa cái mới và cái cũ.", correct: true },
        { text: "Đổi mới ở Việt Nam đã được khẳng định và thành công nhanh chóng.", correct: false },
        { text: "Đổi mới ở Việt Nam là quá trình phát triển nhanh và áp đảo của cái mới.", correct: false }
      ]
    },

    { id: '4_39', lessonId: 'topic4', type: 'mcq', question: "Nội dung nào sau đây là một trong những bài học kinh nghiệm của công cuộc Đổi mới ở Việt Nam từ năm 1986 đến nay?", options: ["Đổi mới toàn diện, nhanh chóng, từ đổi mới chính trị, xã hội đến đổi mới kinh tế, văn hoá.", "Đổi mới phải vì lợi ích của nhân dân, phát huy vai trò chủ động, sáng tạo của nhân dân.", "Kiên quyết giữ vững bản sắc văn hoá, chủ quyền, thống nhất và toàn vẹn lãnh thổ của đất nước.", "Không thay đổi mục tiêu đi lên chủ nghĩa xã hội, kết hợp sức mạnh giai cấp với sức mạnh thời đại."], correctAnswer: 1 },
    
    // Câu 40: Đúng Sai (SSĐĐ)
    {
      id: '4_40', lessonId: 'topic4', type: 'tf',
      question: "“Cách mạng là sự nghiệp của nhân dân, vì nhân dân và do nhân dân. Chính những ý kiến, nguyện vọng và sáng kiến của nhân dân này sinh từ thực tiễn là một nguồn gốc hình thành đường lối đổi mới của Đảng. Dựa vào nhân dân, qua thực tiên phong phú của nhân dân, tiến hành tổng kết, từng bước tìm ra quy luật các mặt của cuộc sống để đi lên – đỏ là chìa khóa của thành công\".\n(Nhiều tác giả, Tài liệu tham khảo phục vụ nghiên cứu tổng kết 30 năm đổi mới, NXB Chính trị Quốc gia Sự thật, Hà Nội, 2013, tr.81)",
      subQuestions: [
        { text: "Cần thực hiện mọi ý kiến, nguyện vọng và sáng kiến của nhân dân.", correct: false },
        { text: "Toàn bộ đường lối Đổi mới hình thành từ các ý kiến của nhân dân.", correct: false },
        { text: "Ý kiến của của nhân dân là một nguồn gốc hình thành đường lối đổi mới.", correct: true },
        { text: "Để thành công, quá trình đổi mới cần dựa vào nhân dân và thực tiễn.", correct: true }
      ]
    },

    { id: '4_41', lessonId: 'topic4', type: 'mcq', question: "Quá trình nào sau đây cho thấy công cuộc Đổi mới ở Việt Nam hiện nay đang tiếp tục được đẩy mạnh?", options: ["Hoàn thành cải cách nền giáo dục.", "Hội nhập quốc tế toàn diện, sâu rộng.", "Hoàn thành quá trình hội nhập khu vực về văn hoá.", "Thoát khỏi khủng hoảng nợ công ở khu vực và toàn cầu."], correctAnswer: 1 },

    // ================= CHỦ ĐỀ 5: LỊCH SỬ ĐỐI NGOẠI =================
    { id: '5_1', lessonId: 'topic5', type: 'mcq', question: "Đầu thế kỉ XX, Phan Bội Châu, Phan Châu Trinh, Nguyễn Ái Quốc là những nhà yêu nước Việt Nam tiêu biểu thực hiện", options: ["những hoạt động đối ngoại bước đầu.", "những hoạt động ngoại giao chính thức.", "các hoạt động ngoại giao với các nước.", "các hoạt động đối ngoại chính thức."], correctAnswer: 0 },
    { id: '5_2', lessonId: 'topic5', type: 'mcq', question: "Trong giai đoạn 1905 – 1909, những hoạt động đối ngoại của Phan Bội Châu chủ yếu diễn ra ở", options: ["Liên Xô.", "Xiêm (Thái Lan).", "Trung Quốc.", "Nhật Bản."], correctAnswer: 3 },
    { id: '5_3', lessonId: 'topic5', type: 'mcq', question: "Trong những năm ở Pháp giai đoạn 1911 - 1925, Phan Châu Trinh đã có hoạt động đối ngoại nào sau đây?", options: ["Viết báo, diễn thuyết để thức tỉnh dư luận Pháp về tình hình Việt Nam.", "Sáng lập Hội Chấn Hoa Hưng Á và nhiều tổ chức chính trị khác.", "Tố cáo và lên án Chính phủ Pháp cùng chính phủ các nước phương Tây.", "Tổ chức phong trào Đông du, tham gia các hoạt động của Đảng Xã hội Pháp."], correctAnswer: 0 },
    { id: '5_4', lessonId: 'topic5', type: 'mcq', question: "Trong giai đoạn 1921 – 1930, Nguyễn Ái Quốc đã tham gia sáng lập.", options: ["Hội Liên hiệp thuộc địa", "Hội Liên hiệp các dân tộc bị áp bức ở Đông Nam Á.", "Hội Liên hiệp các nước thuộc địa và phụ thuộc châu Á.", "Hội Liên hiệp các quốc gia bị áp bức ở Đông Á."], correctAnswer: 0 },
    { id: '5_5', lessonId: 'topic5', type: 'mcq', question: "Hoạt động đối ngoại của Đảng Cộng sản Đông Dương trong giai đoạn 1930-1940 là", options: ["duy trì liên lạc với Quốc tế Cộng sản, các đảng cộng sản và phong trào vô sản ở các nước.", "duy trì liên lạc với Quốc tế Vô sản, các đảng xã hội và phong trào vô sản ở các nước.", "thể hiện sự ủng hộ Liên Xô, các nước xã hội chủ nghĩa và các nước thuộc phe Đồng mình.", "thể hiện sự ủng hộ các nước thuộc phe Đồng mình và các nước xã hội chủ nghĩa."], correctAnswer: 0 },
    { id: '5_6', lessonId: 'topic5', type: 'mcq', question: "Trong giai đoạn 1941 - 1945, chủ trương và chính sách đối ngoại của Đảng Cộng sản Đông Dương được thể hiện chủ yếu thông qua tổ chức nào sau đây?", options: ["Ban Chỉ huy hải ngoại.", "Mặt trận Liên Việt.", "Quốc tế Cộng sản.", "Mặt trận Việt Minh."], correctAnswer: 3 },
    { id: '5_7', lessonId: 'topic5', type: 'mcq', question: "Nhà nước Việt Nam Dân chủ Cộng hoà sau khi mới ra đời đã thực hiện các hoạt động đối ngoại nhằm", options: ["bảo vệ chính quyền, thống nhất đất nước, hoàn thành cách mạng dân tộc dân chủ nhân dân.", "tranh thủ sự ủng hộ của quốc tế đối với sự nghiệp đấu tranh bảo vệ độc lập dân tộc.", "tránh đối đầu cùng lúc nhiều kẻ thù, từng bước đánh bại quân Tường và Trung Hoa Dân Quốc.", "tránh chiến tranh, đàm phán thương lượng bằng mọi giả, đặc biệt là với Chính phủ Pháp."], correctAnswer: 1 },
    
    // Câu 8: Đúng Sai (DSSS)
    {
      id: '5_8', lessonId: 'topic5', type: 'tf',
      question: "Từ tháng 9-1945 đến tháng 12-1946, thay mặt Chính phủ Việt Nam Dân chủ Cộng hoà, Chủ tịch Hồ Chí Minh đã gửi nhiều thư, điện và công hàm cho Đại hội đồng Liên hợp quốc và chính phủ một số nước. Trong đó có 8 văn bản đến Tổng thống Mỹ Tru-man, 4 văn bản đến Tưởng Giới Thạch, 3 văn bản đến Xta-lin, 3 văn bản đến Ngoại trưởng Mỹ, 3 văn bản đến Liên hợp quốc. Nội dung chủ yếu của các văn bản khẳng định tính hợp pháp của Việt Nam Dân chủ Cộng hoà, đề nghị giúp đỡ, công nhận và đặt quan hệ ngoại giao với Việt Nam.",
      subQuestions: [
        { text: "Hồ Chí Minh đã nỗ lực tìm kiếm sự công nhận, giúp đỡ từ cộng đồng quốc tế.", correct: true },
        { text: "Hồ Chí Minh đã tìm cách duy trì độc lập, tự do của Việt Nam bằng mọi giá", correct: false },
        { text: "Chính phủ Việt Nam đã từng bước nhận được sự giúp đỡ, công nhận của nhiều nước trên thế giới.", correct: false },
        { text: "Một số nước trên thế giới đã bước đầu công nhận, thiết lập quan hệ ngoại giao với Việt Nam Dân chủ Cộng hoà.", correct: false }
      ]
    },

    // Câu 9: Đúng Sai (SDSD)
    {
      id: '5_9', lessonId: 'topic5', type: 'tf',
      question: "\"Chính phủ Pháp công nhận nước Việt Nam Dân chủ Cộng hoà là một quốc gia tự do có Chính phủ của mình, Nghị viện của mình, quân đội của mình, tài chính của mình, và là một phần từ trong Liên bang Đông Dương, ở trong khối Liên hiệp Pháp\".\n(Trích: Khoản 1, Hiệp định Sơ bộ Việt - Pháp, ngày 6-3-1946)",
      subQuestions: [
        { text: "Pháp công nhận nền độc lập, tự do của Việt Nam Dân chủ Cộng hoà.", correct: false },
        { text: "Pháp công nhận Việt Nam Dân chủ Cộng hoà là quốc gia tự do.", correct: true },
        { text: "Pháp thừa nhận nền độc lập, tự do của Việt Nam Dân chủ Cộng hoà, thuộc khối Liên hiệp Pháp.", correct: false }, 
        { text: "Pháp công nhận Việt Nam Dân chủ Cộng hoà là quốc gia trong khối Liên hiệp Pháp.", correct: true }
      ]
    },

    { id: '5_10', lessonId: 'topic5', type: 'mcq', question: "Năm 1950, quốc gia đầu tiên trên thế giới thiết lập quan hệ ngoại giao với Việt Nam Dân chủ Cộng hoà là", options: ["Liên Xô.", "Trung Quốc.", "Cộng hoà Dân chủ Đức.", "Cộng hoà Liên bang Đức."], correctAnswer: 1 }
  ]
};

// --- HELPER FUNCTIONS ---
const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// --- CORE APP COMPONENT ---

export default function App() {
  const [currentLesson, setCurrentLesson] = useState(null);
  const [quizStatus, setQuizStatus] = useState('idle');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); 
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isExamMode, setIsExamMode] = useState(false); 
  const [timer, setTimer] = useState(0); 
  const [quizSessionId, setQuizSessionId] = useState(0); 
  const scrollRef = useRef(null); 
  
  // Easter Egg State 
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const [easterEggTitle, setEasterEggTitle] = useState('');

  // FIXED: Settings are now constant defaults (Always ON)
  const settings = useMemo(() => ({
    shuffleQuestions: true,
    shuffleOptions: true,
    autoNext: true 
  }), []);

  const [wrongQuestions, setWrongQuestions] = useState([]);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [optionPermutations, setOptionPermutations] = useState({});

  // --- STALE CLOSURE FIX: Use Refs for Latest State Access ---
  // Create refs to hold the latest state values
  const selectedAnswersRef = useRef(selectedAnswers);

  // Sync refs with state on every render
  selectedAnswersRef.current = selectedAnswers;

  const startQuiz = useCallback((lessonId, isReviewMode = false, specificQuestions = null, isMockExam = false) => {
    let qList = [];
    
    if (specificQuestions) {
      qList = specificQuestions;
    } else if (isMockExam) {
      qList = shuffleArray(DB.questions).slice(0, 40);
    } else {
      qList = DB.questions;
      if (lessonId && lessonId !== 'all') {
        qList = qList.filter(q => q.lessonId === lessonId);
      }
    }

    if (settings.shuffleQuestions && !isReviewMode && !isMockExam) {
      qList = shuffleArray(qList);
    }

    const perms = {};
    if (settings.shuffleOptions) {
      qList.forEach(q => {
        if (q.type === 'mcq') {
          const indices = q.options.map((_, i) => i);
          perms[q.id] = shuffleArray(indices);
        } else if (q.type === 'tf') {
          const indices = q.subQuestions.map((_, i) => i);
          perms[q.id] = shuffleArray(indices);
        }
      });
    }

    setActiveQuestions(qList);
    setOptionPermutations(perms);
    setCurrentLesson(lessonId);
    setQuizStatus('playing');
    setCurrentQuestionIdx(0);
    setScore(0);
    setSelectedAnswers({});
    setIsExamMode(isMockExam);
    setQuizSessionId(Date.now());
    setShowEasterEgg(false);
    
    if (isMockExam) {
        setTimer(45 * 60); 
    } else {
        setTimer(0); 
    }
  }, [settings]);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [currentQuestionIdx]);

  const handleLessonSelect = (id) => {
    if (id === null) {
      setCurrentLesson(null);
      setQuizStatus('idle');
      return;
    }
    startQuiz(id);
  };

  const handleMockExam = () => {
      startQuiz('all', false, null, true);
  };

  const formatTime = (seconds) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // --- REFACTORED calculateScore ---
  // Now uses selectedAnswersRef.current to avoid stale state issues when called from timer
  const calculateScore = useCallback((finalAnswers = null) => {
    let newScore = 0;
    const wrongQs = [];
    
    // IMPORTANT: Use the ref here if no argument is passed!
    // This allows the timer to see the LATEST answers even if the closure is stale.
    const answersToCheck = finalAnswers || selectedAnswersRef.current;

    activeQuestions.forEach(q => {
      if (q.type === 'mcq') {
        if (answersToCheck[q.id] === q.correctAnswer) {
          newScore++;
        } else {
          wrongQs.push(q);
        }
      } else if (q.type === 'tf') {
        let subScore = 0;
        let isPerfect = true;
        q.subQuestions.forEach((sub, idx) => {
          if (answersToCheck[q.id] && answersToCheck[q.id][idx] === sub.correct) {
            subScore += 0.25;
          } else {
            isPerfect = false;
          }
        });
        newScore += subScore;
        if (!isPerfect) wrongQs.push(q);
      }
    });
    setScore(newScore);
    setWrongQuestions(wrongQs);
    
    // Easter Egg Check
    // FIXED: Use Math.abs(diff) < epsilon for float comparison safety
    const maxScore = activeQuestions.length;
    if (Math.abs(newScore - maxScore) < 0.01 && maxScore > 0) {
        triggerEasterEgg();
    }
  }, [activeQuestions]);

  const triggerEasterEgg = () => {
      const titles = ["Thần đồng Lịch sử", "Giáo sư Sử học", "Trạng nguyên Thời đại", "Bách khoa toàn thư sống", "Siêu trí tuệ Việt Nam"];
      setEasterEggTitle(titles[Math.floor(Math.random() * titles.length)]);
      setShowEasterEgg(true);
      playSound('fanfare');
  };

  // --- REFACTORED nextQuestion ---
  // Depends on calculateScore which is now memoized properly
  const nextQuestion = useCallback(() => {
    if (currentQuestionIdx < activeQuestions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      calculateScore(); 
      setQuizStatus('result');
    }
  }, [currentQuestionIdx, activeQuestions.length, calculateScore]); 

  // --- TIMER LOGIC FIX ---
  // Use a Ref to hold the latest calculateScore function.
  // This allows setInterval to call the latest logic without needing to be reset when dependencies change.
  const calculateScoreRef = useRef(calculateScore);
  useEffect(() => {
      calculateScoreRef.current = calculateScore;
  }, [calculateScore]);

  useEffect(() => {
      let interval = null;
      if (quizStatus === 'playing') {
          interval = setInterval(() => {
              setTimer(prev => {
                  if (isExamMode) {
                      if (prev <= 1) {
                          clearInterval(interval);
                          // Call the ref current to get the LATEST function closure
                          // which internally uses selectedAnswersRef for LATEST data
                          calculateScoreRef.current();
                          setQuizStatus('result');
                          return 0;
                      }
                      return prev - 1;
                  } else {
                      return prev + 1;
                  }
              });
          }, 1000);
      } else {
          clearInterval(interval);
      }
      return () => clearInterval(interval);
  }, [quizStatus, isExamMode]); // Dependency array is stable now

  const handleAnswerSelect = (qId, originalIndex) => {
    if (quizStatus !== 'playing') return;
    if (selectedAnswers[qId] !== undefined) return;
    
    const currentQ = activeQuestions.find(q => q.id === qId);
    if (currentQ && originalIndex === currentQ.correctAnswer) {
        playSound('correct');
    } else {
        playSound('wrong');
    }

    setSelectedAnswers(prev => ({ ...prev, [qId]: originalIndex }));
  };

  const handleTFSelect = (qId, originalIndex, value) => {
    if (quizStatus !== 'playing') return;
    const currentAnswers = selectedAnswers[qId] || {};
    if (currentAnswers[originalIndex] !== undefined) return;
    
    const currentQ = activeQuestions.find(q => q.id === qId);
    const subQ = currentQ.subQuestions[originalIndex];
    if (value === subQ.correct) {
        playSound('correct');
    } else {
        playSound('wrong');
    }

    setSelectedAnswers(prev => {
      const currentAns = prev[qId] || {};
      return { ...prev, [qId]: { ...currentAns, [originalIndex]: value } };
    });
  };

  useEffect(() => {
    if (quizStatus !== 'playing') return;

    const currentQ = activeQuestions[currentQuestionIdx];
    if (!currentQ) return;

    let shouldAdvance = false;

    if (currentQ.type === 'mcq') {
      if (selectedAnswers[currentQ.id] !== undefined) {
        shouldAdvance = true;
      }
    } else if (currentQ.type === 'tf') {
      const userAns = selectedAnswers[currentQ.id];
      if (userAns && Object.keys(userAns).length === currentQ.subQuestions.length) {
        shouldAdvance = true;
      }
    }

    if (shouldAdvance) {
      const timer = setTimeout(() => {
        nextQuestion();
      }, 700); 
      return () => clearTimeout(timer);
    }
  }, [selectedAnswers, currentQuestionIdx, quizStatus, activeQuestions, nextQuestion]);

  useEffect(() => {
    if (quizStatus === 'idle' || quizStatus === 'result') return;

    const handleKeyDown = (e) => {
      const currentQ = activeQuestions[currentQuestionIdx];
      
      if (quizStatus === 'playing' && currentQ?.type === 'mcq' && !selectedAnswers[currentQ.id]) {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3 };
        if (keyMap[e.key] !== undefined) {
          const visualIndex = keyMap[e.key];
          const originalIndex = settings.shuffleOptions && optionPermutations[currentQ.id] 
            ? optionPermutations[currentQ.id][visualIndex] 
            : visualIndex;
            
          handleAnswerSelect(currentQ.id, originalIndex);
        }
      }
      
      if (quizStatus === 'review') {
         if (e.key === 'ArrowRight') nextQuestion();
         if (e.key === 'ArrowLeft' && currentQuestionIdx > 0) setCurrentQuestionIdx(prev => prev - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quizStatus, currentQuestionIdx, activeQuestions, selectedAnswers, settings.shuffleOptions, optionPermutations, nextQuestion]);

  const startReviewWrong = () => {
    startQuiz('review', true, wrongQuestions);
  };

  const startReviewAll = () => {
      setQuizStatus('review');
      setCurrentQuestionIdx(0);
  };

  const resetQuiz = () => {
    startQuiz(currentLesson, false, null, isExamMode);
  };

  const renderMCQ = (question) => {
    const userAnswer = selectedAnswers[question.id];
    const isAnswered = userAnswer !== undefined || quizStatus === 'review';
    
    const displayIndices = (settings.shuffleOptions && optionPermutations[question.id])
      ? optionPermutations[question.id]
      : question.options.map((_, i) => i);

    return (
      <div className="space-y-3">
        {displayIndices.map((originalIndex, visualIndex) => {
          const optText = question.options[originalIndex];
          let optionClass = `p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center justify-between group relative `;
          
          if (isAnswered) {
            if (originalIndex === question.correctAnswer) {
                optionClass += "bg-green-100 border-green-500 text-green-800 dark:bg-green-900/30 dark:border-green-500 dark:text-green-300";
            } else if (originalIndex === userAnswer) {
                optionClass += "bg-red-100 border-red-500 text-red-800 dark:bg-red-900/30 dark:border-red-500 dark:text-red-300";
            } else {
                optionClass += "border-gray-200 opacity-50 dark:border-gray-700";
            }
          } else {
            optionClass += "border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 dark:border-gray-700 dark:hover:border-indigo-500 dark:hover:bg-gray-800";
          }

          return (
            <div key={visualIndex} onClick={() => !isAnswered && handleAnswerSelect(question.id, originalIndex)} className={optionClass}>
              <div className="flex items-center gap-3 w-full">
                <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border ${isAnswered && originalIndex === question.correctAnswer ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-500 border-gray-300 dark:bg-gray-800 dark:border-gray-600'}`}>
                  {String.fromCharCode(65 + visualIndex)}
                </span>
                <span className="font-medium text-gray-700 dark:text-gray-200 flex-1">{optText}</span>
              </div>
              {isAnswered && originalIndex === question.correctAnswer && <CheckCircle className="w-6 h-6 text-green-600 absolute right-4" />}
              {isAnswered && originalIndex === userAnswer && originalIndex !== question.correctAnswer && <XCircle className="w-6 h-6 text-red-500 absolute right-4" />}
            </div>
          );
        })}
      </div>
    );
  };

  const renderTF = (question) => {
    const displayIndices = (settings.shuffleOptions && optionPermutations[question.id])
      ? optionPermutations[question.id]
      : question.subQuestions.map((_, i) => i);

    return (
      <div className="space-y-4">
        <div className="mb-4">
            <p className="font-medium italic text-indigo-700 dark:text-indigo-300 mb-3 border-l-4 border-indigo-500 pl-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 rounded-r whitespace-pre-wrap">
                {question.question}
            </p>
            
            {question.tableData && (
                <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-100 dark:bg-gray-700 dark:text-gray-200">
                            <tr>
                                {question.tableData.headers.map((h, i) => (
                                    <th key={i} className="px-4 py-3 border-b border-gray-200 dark:border-gray-600 font-bold">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800">
                            {question.tableData.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="border-b border-gray-100 dark:border-gray-700 last:border-none hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                    {row.map((cell, cIdx) => (
                                        <td key={cIdx} className={`px-4 py-3 ${cIdx === 0 && cell === "" ? "" : "border-l border-gray-100 dark:border-gray-700 first:border-l-0"} text-gray-700 dark:text-gray-300`}>
                                            {cell}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

        {displayIndices.map((originalIndex, visualIndex) => {
          const sub = question.subQuestions[originalIndex];
          const userAns = selectedAnswers[question.id]?.[originalIndex];
          const isAnswered = userAns !== undefined || quizStatus === 'review';
          
          return (
            <div key={visualIndex} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="flex flex-col gap-3">
                <div className="flex-1">
                  <span className="font-bold text-indigo-600 mr-2">{String.fromCharCode(97 + visualIndex)})</span>
                  <span className="text-gray-800 dark:text-gray-200">{sub.text}</span>
                </div>
                {/* Mobile Optimized Buttons: Full width block */}
                <div className="flex w-full mt-1 border rounded-lg overflow-hidden h-12 shadow-sm">
                  <button 
                    onClick={() => !isAnswered && handleTFSelect(question.id, originalIndex, true)} 
                    disabled={isAnswered}
                    className={`flex-1 font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                        userAns === true 
                        ? (sub.correct === true ? 'bg-green-500 text-white' : 'bg-red-500 text-white') 
                        : (isAnswered ? 'bg-gray-100 text-gray-400 border-gray-200 dark:bg-gray-700 dark:border-gray-600' : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300')
                    } border-r dark:border-gray-600`}
                  >
                     ĐÚNG
                  </button>
                  <button 
                    onClick={() => !isAnswered && handleTFSelect(question.id, originalIndex, false)} 
                    disabled={isAnswered}
                    className={`flex-1 font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                        userAns === false 
                        ? (sub.correct === false ? 'bg-green-500 text-white' : 'bg-red-500 text-white') 
                        : (isAnswered ? 'bg-gray-100 text-gray-400 border-gray-200 dark:bg-gray-700 dark:border-gray-600' : 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300')
                    }`}
                  >
                     SAI
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderResultAnalysis = () => {
      const lessonStats = {};
      DB.lessons.forEach(l => lessonStats[l.id] = { total: 0, correct: 0, title: l.title });

      activeQuestions.forEach(q => {
          const lId = q.lessonId;
          if (lessonStats[lId]) {
              lessonStats[lId].total++;
              if (q.type === 'mcq') {
                  if (selectedAnswers[q.id] === q.correctAnswer) lessonStats[lId].correct++;
              } else if (q.type === 'tf') {
                  let subCorrect = 0;
                  q.subQuestions.forEach((sub, idx) => {
                      if (selectedAnswers[q.id]?.[idx] === sub.correct) subCorrect++;
                  });
                  lessonStats[lId].correct += (subCorrect / 4); 
              }
          }
      });

      return (
          <div className="mt-6 mb-6">
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2"><BarChart2 size={20}/> Phân tích kết quả</h3>
              <div className="space-y-3">
                  {Object.values(lessonStats).filter(s => s.total > 0).map((stat, idx) => {
                      const percent = (stat.correct / stat.total) * 100;
                      let barColor = 'bg-red-500';
                      if (percent >= 80) barColor = 'bg-green-500';
                      else if (percent >= 50) barColor = 'bg-yellow-500';

                      return (
                          <div key={idx} className="text-sm">
                              <div className="flex justify-between mb-1">
                                  <span className="font-medium text-gray-700 dark:text-gray-300 truncate pr-2">{stat.title}</span>
                                  <span className="text-gray-500 dark:text-gray-400">{stat.correct.toFixed(1)}/{stat.total}</span>
                              </div>
                              <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                  <div className={`h-full ${barColor}`} style={{ width: `${percent}%` }}></div>
                              </div>
                          </div>
                      )
                  })}
              </div>
          </div>
      );
  };

  // --- GET RESULT MESSAGE HELPER ---
  const getResultFeedback = () => {
    const percentage = activeQuestions.length > 0 ? (score / activeQuestions.length) * 100 : 0;
    
    if (percentage === 100) return { title: "TUYỆT ĐỐI!", msg: "Không thể tin được! Bạn là một thiên tài lịch sử.", color: "text-purple-600" };
    if (percentage >= 90) return { title: "XUẤT SẮC!", msg: "Kiến thức của bạn cực kỳ vững chắc.", color: "text-emerald-600" };
    if (percentage >= 80) return { title: "RẤT TỐT!", msg: "Bạn đã làm bài rất tốt, chỉ sai sót nhỏ thôi.", color: "text-green-600" };
    if (percentage >= 65) return { title: "KHÁ TỐT", msg: "Bạn đã nắm được các kiến thức cơ bản.", color: "text-blue-600" };
    if (percentage >= 50) return { title: "ĐẠT YÊU CẦU", msg: "Bạn đã vượt qua, nhưng cần ôn tập thêm nhé.", color: "text-yellow-600" };
    if (percentage >= 30) return { title: "CẦN CỐ GẮNG", msg: "Kiến thức còn hổng nhiều, hãy ôn lại bài ngay.", color: "text-orange-600" };
    return { title: "CẦN NỖ LỰC HƠN", msg: "Kết quả chưa tốt. Đừng nản lòng, hãy học lại từ đầu nhé!", color: "text-red-600" };
  };

  const resultFeedback = getResultFeedback();

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 py-3 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleLessonSelect(null)}>
            <div className="bg-gradient-to-br from-red-500 to-orange-600 p-2 rounded-lg text-white"><BookOpen size={24} /></div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-600 hidden sm:block">Ôn Thi Lịch Sử 12</h1>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">{isDarkMode ? <Sun size={20} className="text-yellow-400"/> : <Moon size={20} className="text-slate-600"/>}</button>
             {currentLesson && <button onClick={() => handleLessonSelect(null)} className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-full hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition"><Menu size={16}/> Menu</button>}
          </div>
        </div>
      </header>

      {/* EASTER EGG OVERLAY */}
      {showEasterEgg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
              <div className="text-center animate-scale-up">
                   <div className="mb-6 flex justify-center">
                        <div className="relative">
                            <div className="absolute inset-0 bg-yellow-400 blur-3xl opacity-50 rounded-full animate-pulse"></div>
                            <Award size={120} className="text-yellow-400 relative z-10 animate-bounce" />
                        </div>
                   </div>
                   <h2 className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500 mb-4 drop-shadow-lg">
                       XUẤT SẮC!
                   </h2>
                   <p className="text-xl text-white mb-6 font-medium">Bạn đã đạt điểm tuyệt đối 100%</p>
                   <div className="inline-block bg-white/10 border border-white/20 backdrop-blur-md px-8 py-4 rounded-2xl mb-8">
                       <p className="text-gray-300 text-sm uppercase tracking-widest mb-1">Danh hiệu của bạn</p>
                       <p className="text-2xl sm:text-3xl font-bold text-white">{easterEggTitle}</p>
                   </div>
                   <div>
                       <button onClick={() => setShowEasterEgg(false)} className="px-8 py-3 bg-white text-indigo-900 font-bold rounded-full shadow-lg hover:scale-105 transition-transform">
                           Nhận thưởng ngay
                       </button>
                   </div>
                   
                   {/* CSS Confetti Effect */}
                   <div className="absolute inset-0 pointer-events-none overflow-hidden">
                        {[...Array(20)].map((_, i) => (
                            <div key={i} className="absolute animate-fall" style={{
                                left: `${Math.random() * 100}%`,
                                top: `-10%`,
                                animationDelay: `${Math.random() * 2}s`,
                                animationDuration: `${2 + Math.random() * 3}s`
                            }}>
                                <Star size={Math.random() * 20 + 10} className="text-yellow-300" fill="currentColor"/>
                            </div>
                        ))}
                   </div>
              </div>
          </div>
      )}

      {/* FIXED: Increased padding bottom to prevent content from being covered by fixed footer */}
      <main className="max-w-4xl mx-auto p-4 sm:p-8 pb-40 sm:pb-32">
        {!currentLesson ? (
          <div className="animate-fade-in-up space-y-8">
            {/* Dashboard Header */}
            <div className="bg-gradient-to-r from-red-500 to-orange-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
                <div className="relative z-10">
                    <h2 className="text-3xl font-extrabold mb-2">Xin chào! Sẵn sàng ôn tập chưa?</h2>
                    <p className="text-red-100 max-w-lg mb-6">Hệ thống gồm 87 câu hỏi trắc nghiệm & đúng sai bám sát đề cương. Chúc bạn đạt điểm cao!</p>
                    <div className="flex gap-4">
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 flex items-center gap-3">
                            <div className="bg-white p-2 rounded-lg text-red-600"><Layers size={20}/></div>
                            <div>
                                <div className="text-xs text-red-100 uppercase font-bold">Tổng số câu</div>
                                <div className="text-xl font-bold">87</div>
                            </div>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 flex items-center gap-3">
                             <div className="bg-white p-2 rounded-lg text-red-600"><Clock size={20}/></div>
                            <div>
                                <div className="text-xs text-red-100 uppercase font-bold">Thời gian thi</div>
                                <div className="text-xl font-bold">45p</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mock Exam CTA */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <button onClick={handleMockExam} className="col-span-1 md:col-span-2 bg-white dark:bg-gray-800 border-2 border-emerald-500 dark:border-emerald-600 rounded-2xl p-6 flex items-center justify-between hover:shadow-lg hover:scale-[1.01] transition-all group">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <GraduationCap size={32} />
                        </div>
                        <div className="text-left">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">Thi Thử (Mock Exam)</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">40 câu ngẫu nhiên • 45 phút • Chấm điểm ngay</p>
                        </div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
                        <ChevronRight size={24}/>
                    </div>
                 </button>

                 <button onClick={() => handleLessonSelect('all')} className="col-span-1 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white flex flex-col justify-between hover:shadow-lg hover:scale-[1.02] transition-all">
                    <div className="bg-white/20 w-fit p-2 rounded-lg mb-4"><Shuffle size={24}/></div>
                    <div>
                        <h3 className="text-lg font-bold mb-1">Ôn tập ngẫu nhiên</h3>
                        <p className="text-blue-100 text-sm">Làm tất cả câu hỏi không giới hạn thời gian</p>
                    </div>
                 </button>
            </div>

            {/* Lessons Grid */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <BookOpen size={24} className="text-red-500"/>
                        Danh sách chủ đề
                    </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {DB.lessons.map((lesson) => (
                    <button key={lesson.id} onClick={() => handleLessonSelect(lesson.id)} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 rounded-2xl text-left hover:border-red-500 dark:hover:border-red-500 hover:shadow-md transition-all group h-full flex flex-col">
                        <div className="flex justify-between items-start mb-3">
                            <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">Chủ đề</span>
                            <div className="text-gray-300 group-hover:text-red-500 transition-colors"><PlayCircle size={24}/></div>
                        </div>
                        <h4 className="text-lg font-bold text-gray-800 dark:text-white mb-1 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2">{lesson.title}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 flex-1">{lesson.description}</p>
                        
                        <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs text-gray-500">
                             <span>{DB.questions.filter(q => q.lessonId === lesson.id).length} câu hỏi</span>
                             <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform text-red-500 font-medium">Bắt đầu <ChevronRight size={14}/></span>
                        </div>
                    </button>
                ))}
                </div>
            </div>
          </div>
        ) : (
          quizStatus !== 'result' && activeQuestions.length > 0 ? (
            <div className="max-w-2xl mx-auto" key={quizSessionId}> 
              {/* HEADER STATUS BAR - REMOVED STICKY */}
              <div className="flex items-center justify-between mb-6 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-3">
                        <button onClick={() => {setCurrentLesson(null); setQuizStatus('idle')}} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-500"><X size={20}/></button>
                        <div>
                             <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Tiến độ</div>
                             <div className="font-bold text-gray-800 dark:text-white">{currentQuestionIdx + 1} <span className="text-gray-400 text-sm">/ {activeQuestions.length}</span></div>
                        </div>
                  </div>

                  {/* TIMER */}
                  <div className={`flex items-center gap-2 font-mono font-bold text-xl ${isExamMode && timer < 300 ? 'text-red-500 animate-pulse' : 'text-gray-700 dark:text-gray-200'} bg-gray-50 dark:bg-gray-700/50 px-4 py-2 rounded-xl`}>
                      <Clock size={20} className={isExamMode ? "text-emerald-500" : "text-blue-500"} />
                      {formatTime(timer)}
                  </div>
              </div>

              {/* Progress Bar */}
              <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-6">
                  <div className="h-full bg-red-500 transition-all duration-300 ease-out" style={{ width: `${((currentQuestionIdx + 1) / activeQuestions.length) * 100}%` }}></div>
              </div>
              
              {/* Question Card - Auto Scroll Target */}
              {/* REMOVED LARGE SCROLL-MARGIN-TOP since header is no longer sticky */}
              <div ref={scrollRef} className="scroll-mt-4 bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden mb-32 transition-all duration-300 ring-4 ring-gray-50 dark:ring-gray-900">
                <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 p-6 sm:p-8 border-b border-red-100 dark:border-red-900/30">
                   <div className="flex justify-between items-start mb-4">
                        <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold tracking-wide ${activeQuestions[currentQuestionIdx].type === 'tf' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'}`}>
                            {activeQuestions[currentQuestionIdx].type === 'tf' ? 'ĐÚNG / SAI' : 'TRẮC NGHIỆM'}
                        </span>
                        {quizStatus === 'playing' && <span className="flex items-center text-green-600 dark:text-green-400 text-xs font-bold gap-1 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full"><Zap size={12} fill="currentColor"/> Tự động chuyển</span>}
                   </div>
                   <h3 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white leading-relaxed">
                     {activeQuestions[currentQuestionIdx].type === 'mcq' ? activeQuestions[currentQuestionIdx].question : "Đọc đoạn tư liệu sau và trả lời:"}
                   </h3>
                </div>
                <div className="p-6 sm:p-8">{activeQuestions[currentQuestionIdx].type === 'mcq' ? renderMCQ(activeQuestions[currentQuestionIdx]) : renderTF(activeQuestions[currentQuestionIdx])}</div>
              </div>
              
              {/* FIXED BOTTOM NAVIGATION - ONLY FOR REVIEW MODE */}
              {quizStatus === 'review' && (
                <div className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 p-4 z-50 shadow-lg-up safe-area-pb">
                    <div className="max-w-2xl mx-auto flex justify-between items-center gap-4">
                        <button onClick={() => currentQuestionIdx > 0 && setCurrentQuestionIdx(prev => prev - 1)} disabled={currentQuestionIdx === 0} className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 transition-colors"><ChevronLeft size={24} /></button>
                        
                        <div className="flex-1 text-center">
                            <div className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Chế độ xem lại</div>
                            <div className="h-1 w-24 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto overflow-hidden">
                                <div className="h-full bg-blue-500" style={{width: `${((currentQuestionIdx + 1) / activeQuestions.length) * 100}%`}}></div>
                            </div>
                        </div>

                        {currentQuestionIdx === activeQuestions.length - 1 ? (
                            <button onClick={() => setQuizStatus('result')} className="h-12 px-6 rounded-full font-bold text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-200 dark:shadow-none flex items-center justify-center gap-2 transition-transform active:scale-95">Xong <CheckCircle size={20} /></button>
                        ) : (
                            <button onClick={nextQuestion} className="w-12 h-12 rounded-full flex items-center justify-center bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-200 dark:shadow-none transition-transform active:scale-95"><ChevronRight size={24} /></button>
                        )}
                    </div>
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-md mx-auto text-center pt-6 sm:pt-10 animate-fade-in-up">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 border border-gray-100 dark:border-gray-700 relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-orange-500"></div>
                 <div className="w-24 h-24 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full mx-auto flex items-center justify-center shadow-lg shadow-orange-200 dark:shadow-none mb-6">
                    <Award size={48} className="text-white" />
                 </div>
                 {/* DYNAMIC RESULT FEEDBACK */}
                 <h2 className={`text-3xl font-extrabold mb-2 ${resultFeedback.color}`}>{resultFeedback.title}</h2>
                 <p className="text-gray-500 dark:text-gray-400 mb-8">{resultFeedback.msg}</p>
                 
                 <div className="bg-gray-50 dark:bg-gray-700/30 rounded-2xl p-6 mb-8 border border-gray-100 dark:border-gray-700">
                    <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-widest mb-2">Tổng điểm</div>
                    <div className="flex items-baseline justify-center gap-2">
                        <span className={`text-6xl font-black tracking-tighter ${resultFeedback.color}`}>{score.toFixed(2)}</span>
                        <span className="text-xl text-gray-400 font-medium">/ {activeQuestions.length}</span>
                    </div>
                 </div>

                 {/* RESULT ANALYSIS CHART */}
                 {renderResultAnalysis()}

                 <div className="flex flex-col gap-3">
                   <button onClick={startReviewAll} className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 dark:shadow-none flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"><Eye size={20} /> Xem lại bài làm</button>
                   
                   {wrongQuestions.length > 0 && (
                       <button onClick={startReviewWrong} className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-lg shadow-amber-200 dark:shadow-none flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"><RotateCcw size={20} /> Ôn lại câu sai ({wrongQuestions.length})</button>
                   )}
                   <div className="grid grid-cols-2 gap-3 mt-2">
                       <button onClick={resetQuiz} className="py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"><RefreshCw size={18} /> Làm lại</button>
                       <button onClick={() => handleLessonSelect(null)} className="py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-white font-bold rounded-xl transition-colors">Chọn bài khác</button>
                   </div>
                 </div>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}