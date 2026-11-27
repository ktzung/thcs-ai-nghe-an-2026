"""Subject-specific examples and daily teaching workflows, written independently."""
JOBS = [
 ('giao-an','Kế hoạch bài dạy','Mục tiêu → hoạt động → minh chứng','Một kế hoạch có phân hóa và phương án giấy'),
 ('bai-giang','Bài giảng & học liệu','Ý tưởng → storyboard → bản trình chiếu','Storyboard 8 trang có câu hỏi và ghi chú giảng'),
 ('tro-choi','Trò chơi học tập','Luật chơi → lựa chọn → giải thích','Ba thẻ thử thách có phản hồi theo nội dung'),
 ('kiem-tra','Đề kiểm tra & rubric','Phạm vi → câu hỏi → đáp án → thẩm định','Phiếu kiểm tra mẫu, ma trận nhỏ và hướng dẫn chấm'),
 ('phan-hoi','Phản hồi & phân hóa','Minh chứng → phản hồi → việc sửa','Ca bài làm hư cấu và phản hồi giúp học sinh tiến bộ'),
 ('sang-kien','Sáng kiến kinh nghiệm','Vấn đề → giải pháp → kế hoạch minh chứng','Đề cương sáng kiến và công cụ thu minh chứng'),
]

# Each quiz is authored to match the subject's existing example, not a renamed generic quiz.
QUIZZES = {
 'toan': [('Hai bảng giá A = 12 + 5x và B = 24 + 3x bằng nhau tại đâu?', ['x = 6 km','x = 12 km','x = 3 km'],0,'Giải 12 + 5x = 24 + 3x được x = 6; thay lại cả hai đều bằng 42 nghìn đồng.'),('Đi 8 km, phương án nào rẻ hơn?', ['A, vì phí mở đầu thấp','B, vì 48 < 52 nghìn đồng','Hai phương án bằng nhau'],1,'Tính toàn bộ chi phí: A = 52; B = 48. Không chỉ so phí mở đầu.'),('A = 12 + 5x; B = 24 + 5x. Kết luận nào đúng với x ≥ 0?', ['Có một giao điểm','A luôn rẻ hơn B 12 nghìn đồng','B rẻ hơn khi đi xa'],1,'Cùng hệ số góc, khác phí đầu: hai đường song song và chênh lệch không đổi.')],
 'ngu-van': [('Chi tiết “đặt hai chiếc bát rồi cất một chiếc” trước hết là gì?', ['Một hành động được kể trong văn bản','Bằng chứng chắc chắn một người đã mất','Thông tin về tác giả'],0,'Hành động là quan sát từ câu chữ; nguyên nhân là suy luận cần kiểm tra.'),('Cách viết nào tôn trọng giới hạn ngữ liệu?', ['Bà chắc chắn đã mất người thân','Hành động gợi sự chờ đợi, nhưng văn bản chưa nói rõ người vắng mặt','Tác giả viết truyện sau chiến tranh'],1,'Cách viết thứ hai gắn chi tiết với cách hiểu và giữ giới hạn điều chưa biết.'),('Sau khi nêu dẫn chứng, đoạn lập luận cần gì?', ['Một dẫn chứng khác ngay lập tức','Giải thích dẫn chứng hỗ trợ nhận định như thế nào','Tên của thật nhiều biện pháp tu từ'],1,'Giải thích mối nối giúp người đọc kiểm tra lập luận; không chỉ liệt kê chi tiết.')],
 'tieng-anh': [('Alex: “Shall we meet at the café on Saturday?” Em chưa biết giờ. Nên hỏi gì?', ['What time works for you?','I am twelve.','Yesterday was sunny.'],0,'Câu hỏi bổ sung đúng thông tin đang thiếu là thời gian.'),('Chưa nghe rõ giờ hẹn, em có thể nói gì?', ['Could you say the time again, please?','You are wrong.','I don’t like books.'],0,'Câu hỏi lại lịch sự giúp duy trì giao tiếp.'),('Quán đóng cửa, hai bạn đổi sang thư viện lúc 10 giờ. Câu xác nhận nào đủ?', ['See you sometime.','The library at ten on Saturday, then?','Coffee is nice.'],1,'Câu xác nhận gồm nơi, giờ và ngày. Các câu mẫu không bao quát mọi diễn đạt phù hợp.')],
 'khoa-hoc-tu-nhien': [('Nguồn 6 V, R1 = R2 = 20 Ω mắc nối tiếp. Dòng tổng bằng bao nhiêu?', ['0,15 A','0,30 A','0,60 A'],0,'R tương đương = 40 Ω; I = 6/40 = 0,15 A.'),('Cũng nguồn và điện trở đó, mắc song song. Dòng tổng bằng bao nhiêu?', ['0,15 A','0,60 A','1,20 A'],1,'R tương đương = 10 Ω; I tổng = 6/10 = 0,60 A. Mỗi nhánh 0,30 A.'),('Muốn xét ảnh hưởng của U tới I ở mạch nối tiếp cần làm gì?', ['Đổi U, giữ nguyên hai điện trở và cách mắc','Đổi cả U và R mỗi lần','Chỉ đo một điểm rồi kết luận mọi trường hợp'],0,'Thay một biến, giữ các yếu tố cần thiết giúp so sánh có căn cứ trong mô hình lý tưởng.')],
 'lich-su': [('Theo nguồn tổng thuật của bảo tàng, sự kiện nào ở 10/10/1427?', ['Trận Chi Lăng','Chiến dịch kết thúc','Cần Trạm'],0,'Bài của Bảo tàng Lịch sử Quốc gia đặt trận Chi Lăng ở 10/10; Cần Trạm ở 15/10.'),('Bài viết năm 2013 về chiến dịch 1427 thuộc loại nào?', ['Nhật ký nhân chứng năm 1427','Bài tổng thuật hiện đại','Chiếu lệnh gốc'],1,'Cần nhận diện tính chất nguồn; không gọi bài tổng thuật là chứng ngôn trực tiếp.'),('Khẳng định nào cần sửa vì vượt bằng chứng?', ['Địa hình là một yếu tố cần xem xét','Chiến thắng chỉ do địa hình, không có yếu tố nào khác','Cần đối chiếu thêm nguồn'],1,'Từ “chỉ” loại bỏ các yếu tố khác trong khi nguồn còn mô tả tổ chức và chiến thuật.')],
 'dia-li': [('60 mm mưa trên 1000 m² tương ứng bao nhiêu m³ nước?', ['60 m³','600 m³','6 m³'],0,'Đổi 60 mm = 0,06 m rồi nhân 1000 m², được 60 m³.'),('Giữ mưa và diện tích, tăng bề mặt xây dựng trong mô hình sẽ làm gì?', ['Chảy tràn tăng theo hệ số giả định','Tổng nước mưa tự tăng','Chắc chắn dự báo đúng mức ngập thực tế'],0,'Mô hình trộn hệ số chảy tràn 75% và 20%; tổng đầu vào vẫn giữ nguyên.'),('Dùng mô hình cho sân trường thật cần làm gì trước?', ['Dùng nguyên hệ số tự đặt để thiết kế cống','Đo và đối chiếu đất, dốc, độ ẩm, mưa và thoát nước','Chỉ cần đổi tên địa điểm'],1,'Các hệ số là giả định cho bài học, không phải thông số khảo sát hay thiết kế thực tế.')],
 'tin-hoc': [('BFS lấy ô nào ra xử lý tiếp?', ['Ô vào hàng đợi sớm nhất','Ô gần đích nhất theo mắt nhìn','Ô được chọn ngẫu nhiên'],0,'Hàng đợi FIFO là cơ chế duyệt theo lớp khoảng cách.'),('Vì sao đánh dấu ô đã khám phá?', ['Để ô đó không xuất hiện trong đường cuối','Để tránh thêm lại cùng một ô nhiều lần','Để tăng chi phí đi qua ô'],1,'Dấu đã khám phá tránh lặp và giúp lưu ô cha một cách nhất quán.'),('BFS bảo đảm đường có số bước ít nhất trong điều kiện nào của mẫu?', ['Bốn hướng, mọi bước cùng chi phí','Mọi mạng có trọng số bất kỳ','Chỉ khi đi được theo đường thẳng'],0,'Tính tối ưu số bước dựa trên các cạnh có cùng chi phí; không suy rộng sang trọng số khác nhau.')],
 'cong-nghe': [('Khung tam giác 2 lớp có chi phí 18 điểm/lớp, gia cường thêm 8. Tổng là?', ['36 điểm','44 điểm','26 điểm'],1,'18 × 2 + 8 = 44, vượt ngân sách 40 điểm.'),('Dữ liệu thử tải trên trang là gì?', ['Chứng nhận cầu thật','Điểm thử hư cấu của mô hình cùng điều kiện','Khối lượng tính bằng kg'],1,'Bảng dùng điểm thử quy ước, không phải thông số chịu lực công trình.'),('Khi so hai nguyên mẫu, điều gì cần giữ nhất quán?', ['Nhịp cầu, vật liệu, cách đặt và tăng tải','Chỉ màu giấy','Thay mọi yếu tố cùng lúc'],0,'Phép thử công bằng cần kiểm soát điều kiện để diễn giải khác biệt.')],
 'giao-duc-cong-dan': [('Ảnh bạn đang buồn vừa bị đăng kèm lời đùa. Bước nào có căn cứ?', ['Chuyển tiếp để xin ý kiến nhiều người','Dừng lan truyền, đề nghị gỡ và hỏi riêng nhu cầu của bạn','Bịa thêm chuyện để cảnh báo'],1,'Giảm lan truyền và hỗ trợ người bị ảnh hưởng là những hành động cụ thể, tôn trọng.'),('Che tên trong ảnh tin nhắn đã bảo đảm ẩn danh chưa?', ['Luôn luôn','Chưa chắc, ngữ cảnh có thể nhận ra người','Chỉ cần đổi màu chữ'],1,'Thông tin nhận diện có thể nằm trong hoàn cảnh và chi tiết chứ không chỉ tên.'),('Nhờ AI sửa lời góp ý nên làm gì?', ['Dán nguyên tên, ảnh và chuyện riêng','Dùng tình huống giả định, bỏ nhận diện và tự đọc lại','Gửi nguyên lời AI vì AI chịu trách nhiệm'],1,'Giảm dữ liệu và tự thẩm định giúp giữ trách nhiệm của người viết.')],
 'am-nhac': [('Lưới một ô nhịp 4/4, mỗi phách bốn phần có bao nhiêu bước?', ['4','8','16'],2,'Bốn phách × bốn phân chia = 16 bước.'),('Tăng BPM của cùng mẫu làm gì?', ['Tăng số phách trong ô','Làm ô nhịp ngắn hơn về thời gian','Biến 4/4 thành 3/4'],1,'Tốc độ làm thay đổi thời gian, không đổi cấu trúc nhịp đã chọn.'),('Muốn biến tấu đúng một phách nên làm gì?', ['Đổi mọi vị trí trên lưới','Chỉ sửa bốn ô thuộc một phách, giữ phần còn lại','Chỉ đổi tên sản phẩm'],1,'Ràng buộc giúp nghe rõ tác động của thay đổi có chủ đích.')],
 'mi-thuat': [('Yếu tố nào phù hợp kiểm tra thứ bậc thị giác?', ['Nhờ bạn xem ba giây rồi nói điều nhớ trước','Đếm số màu càng nhiều càng tốt','Chỉ xem dung lượng tệp'],0,'Phản hồi người xem cung cấp minh chứng về điều được chú ý và ghi nhớ.'),('Vì sao thử thu nhỏ poster?', ['Để chắc chắn poster đã đẹp','Để kiểm tra thông điệp và lời kêu gọi còn đọc được','Để bỏ qua tương phản'],1,'Thu nhỏ giúp lộ vấn đề kích thước chữ và phân cấp; vẫn cần thẩm định bằng mắt.'),('SVG trong mẫu hữu ích vì sao?', ['Giữ hình vector và chữ có thể chỉnh','Tự bảo đảm mọi bảng màu dễ đọc','Tự chứng minh bản quyền mọi ảnh'],0,'Định dạng hỗ trợ chỉnh sửa, không thay việc kiểm tra thẩm mỹ, đọc và quyền sử dụng.')],
 'giao-duc-the-chat': [('Người phòng thủ chắn đường A–B. Có thể thử gì?', ['Chuyền ngay, không quan sát','B di chuyển tạo góc, A quan sát lại','Khẳng định chuyền chắc chắn thành công'],1,'Chuyển động người không bóng có thể mở góc nhận; vẫn cần đọc lại tình huống.'),('Sa bàn tĩnh chưa cho biết đầy đủ điều gì?', ['Vị trí biểu diễn','Tốc độ, thời điểm và kỹ thuật đang biến đổi','Hướng rổ được vẽ'],1,'Sơ đồ không mô phỏng chuyển động thực, luật và va chạm đầy đủ.'),('Phản hồi nào giúp bạn sửa cách phối hợp?', ['Bạn kém thể lực','Khi D che đường chuyền, thử di chuyển để tạo góc nhận mới','Bạn luôn luôn làm sai'],1,'Phản hồi dựa trên dấu hiệu vị trí và một hành động có thể thử, không gắn nhãn con người.')],
 'hoat-dong-trai-nghiem': [('Tổng 120 phút công việc của nhóm có bằng 120 phút thời gian lịch không?', ['Luôn bằng nhau','Không nhất thiết: còn phụ thuộc phân vai và thứ tự công việc','Luôn chỉ cần 30 phút'],1,'Phút công việc là khối lượng, khác thời gian hoàn thành khi làm song song hoặc có phụ thuộc.'),('Chọn cả chậu mới và tận dụng chậu cần làm gì?', ['Bỏ qua vì còn tiền','Giải thích nhu cầu hoặc chọn một phương án thay thế','Tự gán cả hai là bắt buộc'],1,'Đề bài xem đây là hai phương án thay thế; chọn cả hai cần có lý do mới.'),('Phản tư hướng nghiệp nên dựa vào điều gì?', ['Một lựa chọn để kết luận nghề cố định','Hành động đã làm, minh chứng và điều muốn thử tiếp','So sánh nhãn tính cách của mọi bạn'],1,'Trải nghiệm giúp hiểu thêm sở thích qua hành động; không dự đoán nghề từ bảng chọn.')],
}

SPECIAL = {
 'toan': ('Soạn công thức & đề Toán', 'LaTeX → xem trước → kiểm tra → đưa vào tài liệu', ['Giữ công thức ở dạng có thể sửa; phân biệt dấu trừ, phân số, chỉ số và điều kiện xác định.','Với Word, tạo vùng Equation rồi chọn định dạng LaTeX hoặc UnicodeMath theo phiên bản; kiểm tra bản Professional sau khi dán.','Tách bản đề với bản đáp án; làm độc lập từng câu, thử nghiệm và điều kiện trước khi chốt.','Không dùng một hình vẽ thiếu giả thiết như bằng chứng; ghi rõ đơn vị, miền giá trị và quy tắc làm tròn.']),
 'ngu-van': ('Ngữ liệu, dẫn chứng & lập luận','Văn bản → câu nguồn → cách hiểu → phản biện',['Dùng ngữ liệu tự biên soạn hoặc được phép; ghi tác giả/nguồn đúng nếu có.','Đánh số câu, tách lời văn bản khỏi suy luận; không bịa hoàn cảnh sáng tác.','Thiết kế hai cách đọc có thể tranh luận bằng câu chữ, không đặt một cảm xúc làm đáp án duy nhất.','Rubric đánh giá nhận định, bằng chứng, giải thích và sửa bản thảo; không dùng điểm máy để kết luận tác giả bài viết.']),
 'tieng-anh': ('Khoảng trống thông tin & hội thoại','Vai A/B → mục đích nói → hỏi lại → xác nhận',['Giữ thông tin riêng trên hai thẻ vai để học sinh thật sự cần trao đổi.','Gắn mẫu câu với chức năng: đề nghị, làm rõ, từ chối lịch sự và xác nhận.','Chấp nhận cách nói khác nếu đạt mục đích; phân biệt phát âm, độ trôi chảy và hoàn thành nhiệm vụ.','Chuẩn bị bản chữ để dùng khi không có âm thanh; không thu bản ghi nhận diện khi chưa có quy trình phù hợp.']),
 'khoa-hoc-tu-nhien': ('Giả thuyết & thiết kế thí nghiệm','Câu hỏi → biến → đo → giải thích',['Ghi biến thay đổi, biến đo và biến giữ nguyên trước khi chạy mô hình.','Dùng đơn vị và tính lại một điểm; phân biệt số liệu đo với số liệu mô phỏng.','Chỉ dẫn thao tác thật theo quy trình và thiết bị giáo viên đã thẩm định.','Nêu sai số, giới hạn mô hình và một cách đối chiếu độc lập; không làm thí nghiệm nguy hiểm theo gợi ý tự sinh.']),
 'lich-su': ('Hồ sơ nguồn & trục thời gian','Ai viết → khi nào → nói gì → giới hạn',['Ghi rõ loại tư liệu, người/đơn vị biên soạn, thời điểm và đường dẫn.','Thẻ diễn giải không được trình bày như trích dẫn nguyên văn hay lời nhân chứng.','Tách kiểm tra niên đại khỏi giải thích nhân quả; đối chiếu khẳng định tuyệt đối.','Chuẩn bị chú giải nguồn và câu hỏi “cần tìm thêm gì”, không tự dựng tư liệu để lấp chỗ thiếu.']),
 'dia-li': ('Dữ liệu, đơn vị & bản đồ','Nguồn → bảng → biểu diễn → nhận định',['Ghi thời gian, phạm vi và đơn vị của mọi dữ liệu; đánh dấu rõ số liệu giả định.','Tính lại chuyển đổi mm–m–m³, kiểm tra tổng và mẫu số khi dùng phần trăm.','Sơ đồ lưu vực minh họa không thay cho bản đồ có tọa độ, tỉ lệ, chú giải và nguồn.','Không dùng mô hình lớp học cho cảnh báo hoặc thiết kế thực tế; nêu dữ liệu còn cần đo.']),
 'tin-hoc': ('Giả mã & bộ ca kiểm thử','Đầu vào → trạng thái → dừng → kiểm thử',['Viết hợp đồng đầu vào/đầu ra và điều kiện thuật toán đúng.','Ghi dấu vết dữ liệu trung gian thay vì chỉ đưa kết quả cuối.','Có ca thường, ca biên, ca không có lời giải; ghi đáp án dự kiến trước khi chạy.','Tách điều kiện cùng chi phí khỏi mạng có trọng số; không chạy mã lạ từ câu trả lời AI.']),
 'cong-nghe': ('Hồ sơ thiết kế & phép thử','Nhu cầu → ràng buộc → phương án → cải tiến',['Viết yêu cầu quan sát được và giới hạn vật liệu, chi phí, thời gian.','So sánh ít nhất hai cấu hình bằng cùng tiêu chí; dữ liệu thử hư cấu phải có nhãn.','Phép thử nguyên mẫu phải giữ cùng điều kiện và có điểm dừng an toàn.','Ghi thiết kế đã sửa và lý do dựa bằng chứng; không suy rộng bảng điểm thành tải trọng công trình thật.']),
 'giao-duc-cong-dan': ('Bản đồ các bên liên quan','Tình huống → nhu cầu → tác động → khắc phục',['Dùng tình huống hư cấu, có nhiều bên chịu ảnh hưởng và nhiều bước xử lý.','Yêu cầu giải thích lựa chọn và hệ quả, không chỉ hỏi đúng/sai.','Nếu viện dẫn quy định, bổ sung văn bản chính thức còn hiệu lực và đúng phạm vi.','Đánh giá lý lẽ và hành động; không tự động xếp loại đạo đức hoặc khẳng định vi phạm pháp luật từ đoạn kể.']),
 'am-nhac': ('Tiết tấu, ký âm & quyền sử dụng','Cảm phách → biểu diễn → biến tấu → nghe lại',['Ghi nhịp, tốc độ, số ô và cách chia phách; đối chiếu lưới với trình diễn.','Phân biệt tiếng tổng hợp và bản ghi nhạc cụ thật; tạo mẫu gốc có thể tái hiện.','Giới hạn biến tấu một yếu tố để học sinh nghe và giải thích tác động.','Kiểm tra quyền sử dụng giai điệu, lời và bản ghi; không gán nhãn tác giả cho sản phẩm AI.']),
 'mi-thuat': ('Bố cục & tài sản thị giác','Thông điệp → phác → thử nhỏ → sửa',['Chốt người xem và thông điệp trước khi chọn hình, màu và kiểu chữ.','Dựng hai phác thảo, kiểm tra phân cấp bằng quan sát ba giây.','Lưu phiên bản chỉnh sửa và mô tả thay thế; kiểm tra chữ/nền khi thu nhỏ.','Ghi nguồn ảnh, giấy phép và phần tự dựng; không dùng logo hay hình có quyền mà chưa kiểm tra.']),
 'giao-duc-the-chat': ('Sa bàn & phiếu quan sát','Vị trí → quyết định → phối hợp → phản hồi',['Vẽ rõ vai trò, bóng và hướng chơi; chỉ ra thông tin sơ đồ chưa mô phỏng.','Chọn dấu hiệu quan sát được như tạo góc nhận và nhìn trước khi chuyền.','Phân biệt đánh giá quyết định chiến thuật với sức khỏe và thể lực.','Điều chỉnh thực hành theo điều kiện và quy trình của giáo viên; có cách tham gia qua quan sát hoặc vẽ.']),
 'hoat-dong-trai-nghiem': ('Kế hoạch trải nghiệm & phản tư','Mục tiêu → phân vai → làm → minh chứng',['Tách tiền/điểm chi phí, khối lượng công việc và thời gian lịch.','Chỉ rõ trách nhiệm, phụ thuộc, mốc bàn giao và phương án khi vắng người.','Dùng nhật ký hành động, sản phẩm và phản hồi thay vì chỉ tự nhận xét chung.','Hướng nghiệp từ việc đã thử và điều muốn thử tiếp; không gắn nhãn tính cách hay nghề cố định.']),
}

WEAK = {
 'toan':'B rẻ hơn ở mọi quãng đường vì giá mỗi km thấp hơn.',
 'ngu-van':'Bà chắc chắn đã mất người thân nên đặt hai bát. Em thấy truyện rất cảm động.',
 'tieng-anh':'Alex: Shall we meet at the café? / You: Yes. / Alex: What time? / You: Coffee is good.',
 'khoa-hoc-tu-nhien':'Nhóm tăng điện áp và đổi điện trở cùng lúc. Dòng lớn hơn nên kết luận chỉ điện áp làm dòng tăng.',
 'lich-su':'Bài viết năm 2013 là nhật ký nhân chứng 1427. Chiến thắng chỉ do địa hình.',
 'dia-li':'60 mm trên 1000 m² là 600 m³. Dùng các hệ số trên trang để thiết kế cống cho trường.',
 'tin-hoc':'Mỗi bước chọn ô nhìn gần đích nhất. Vì thế luôn có đường ít bước nhất, kể cả khi có trọng số.',
 'cong-nghe':'Chọn cấu hình có điểm thử cao nhất dù vượt ngân sách; bảng đã chứng minh cầu thật chịu tải tốt.',
 'giao-duc-cong-dan':'Em chuyển tiếp ảnh đã che tên để nhiều người cùng xử lý, như vậy chắc chắn đã ẩn danh.',
 'am-nhac':'Tăng BPM để ô nhịp có thêm phách. Em đổi toàn bộ mẫu rồi gọi đó là sửa một phách.',
 'mi-thuat':'Em thêm nhiều màu và chữ để đẹp hơn, chưa hỏi người xem nhìn thấy gì trước.',
 'giao-duc-the-chat':'Cứ chuyền ngay vì sơ đồ chắc chắn bảo đảm ghi điểm; không cần quan sát người phòng thủ.',
 'hoat-dong-trai-nghiem':'Tổng 180 phút công việc nên nhóm chắc chắn xong trong 180 phút. Chọn việc này chứng minh em hợp một nghề cố định.',
}

EXAM_INPUTS = {
 'toan':'Bảng giá giả định, x ≥ 0 là quãng đường (km): A = 12 + 5x; B = 24 + 3x. Chi phí tính bằng nghìn đồng. Giá không phụ thuộc thời điểm và chưa xét khoản thu khác. Có thể dùng giấy ô vuông hoặc lab đồ thị trên chuyên trang.',
 'ngu-van':'Ngữ liệu tự biên soạn “Chiếc ghế bên cửa sổ”:\nChiều nào, bà cũng kéo chiếc ghế gỗ ra sát cửa sổ. Bà đặt lên bàn hai chiếc bát, rồi lặng lẽ cất một chiếc vào tủ. Tôi hỏi ai sẽ ngồi ở chiếc ghế còn lại. Bà nhìn khoảng sân vừa tạnh mưa: “Để đó, con ạ.” Mấy hôm sau, chú đưa thư ghé qua, đặt một phong bì trước cửa. Bà đọc rất chậm; bàn tay giữ góc giấy không còn run như lúc mở. Bữa cơm tối ấy, bà vẫn đặt hai chiếc bát. Lần này, bà không cất chiếc nào. Tôi ngồi xuống chiếc ghế bên cửa sổ và kể bà nghe chuyện ở trường.',
 'tieng-anh':'Thẻ vai A: rảnh lúc 10 giờ thứ Bảy, muốn hẹn tại quán cà phê. Thẻ vai B: rảnh lúc 10 giờ, không rảnh lúc 11 giờ; biết quán đóng cửa thứ Bảy, thư viện bên cạnh vẫn mở trong tình huống hư cấu. Hai bạn cần chốt ngày, giờ và nơi. Dùng lời của mình; có thể hỏi lại và đề nghị thay thế.',
 'khoa-hoc-tu-nhien':'Mô hình nguồn DC lý tưởng; bỏ qua điện trở trong và dây dẫn. U = 6 V, R1 = R2 = 20 Ω. Có thể chuyển nối tiếp/song song; có thể thay U = 3, 6, 9 V khi giữ điện trở và cách mắc. Dùng giấy tính hoặc lab trên trang; không thao tác với điện lưới.',
 'lich-su':'Dùng phiếu nguồn bài “Chiến thắng Chi Lăng–Xương Giang (8/10 đến 3/11/1427)” của Bảo tàng Lịch sử Quốc gia, đăng 15/10/2013, liên kết ở mục nguồn chuyên trang. Giáo viên chuẩn bị bản nguồn hợp lệ khi in. Bốn thẻ diễn giải trong lab: viện binh tiến vào, Chi Lăng, Cần Trạm, kết thúc chiến dịch. Các mốc cần đối chiếu: 08/10, 10/10, 15/10, 03/11/1427. Không gọi thẻ là trích sử liệu đương thời.',
 'dia-li':'Dữ liệu/hệ số giả định: mưa 60 mm, diện tích 1000 m². Bề mặt xây dựng: 75% chảy tràn, 15% thấm, 10% giữ lại; bề mặt nhiều cây: 20%, 65%, 15%. Trộn tuyến tính theo tỉ lệ diện tích. So sánh tỉ lệ xây dựng 40% và 80%, giữ các đầu vào khác. Hệ số dùng cho bài học, không phải số đo hay thông số thiết kế.',
 'tin-hoc':'Lưới 6 hàng × 8 cột, tọa độ (hàng,cột) tính từ 1. S = (1,1), đích = (6,8). Tường: (1,3),(2,3),(3,3),(4,3),(4,5),(5,5),(6,2). Robot đi phải–xuống–trái–lên nếu ô hợp lệ; không đi chéo; mỗi bước cùng chi phí. Dùng lab hoặc vẽ giấy. Có thể tạo một ca thử mới theo câu hỏi, cần ghi rõ dữ kiện của ca đó.',
 'cong-nghe':'Cầu mô hình cùng nhịp/vật liệu. Chi phí mỗi lớp: mặt phẳng 8, gấp nếp 12, khung tam giác 18 điểm; gia cường thêm 8 điểm cho cấu hình. Điểm thử hư cấu theo 1/2/3 lớp: mặt phẳng 2/5/8, gấp nếp 6/11/15, tam giác 9/16/21; gia cường thêm 2 điểm thử. Ngân sách 40 điểm chi phí; mục tiêu 10 điểm thử. Các điểm không phải kg hoặc chứng nhận tải.',
 'giao-duc-cong-dan':'Tình huống hư cấu: một bạn đăng vào nhóm lớp ảnh một bạn khác đang khóc kèm lời đùa; có người muốn chuyển tiếp. Một tình huống khác là tin nhắn riêng về chuyện gia đình được nhờ giữ kín. Không dùng ảnh, tên hoặc tin nhắn thật. Học sinh cần xét người liên quan, tác động, lời nhắn và bước khắc phục, không đưa kết luận pháp lý.',
 'am-nhac':'Một ô nhịp 4/4, mỗi phách bốn phần, đánh số bước 1–16. Mẫu gốc: âm trầm ở 1 và 9; âm vừa ở 5 và 13; âm sáng ở 1,3,5,7,9,11,13,15. Tốc độ khởi đầu 84 BPM. Học sinh có thể dùng bàn nhịp trên trang hoặc gõ tay; biến tấu chỉ một phách, ghi bản gốc và bản mới.',
 'mi-thuat':'Thông điệp chính: “Mỗi giọt đều quý”; dòng phụ: “Khóa vòi sau khi sử dụng”. Dùng hình giọt nước tự dựng, một hình chính và tối đa hai cấp chữ. Thử hai trong ba bố cục: trung tâm, chia mảng, chéo. Có thể dùng xưởng SVG hoặc giấy. Bảng màu và thứ bậc phải được kiểm tra ở kích thước nhỏ và qua phản hồi người xem.',
 'giao-duc-the-chat':'Tình huống sa bàn: rổ ở bên trái; A có bóng phía trên bên phải, B không bóng phía dưới bên phải. D đứng trên đường nối A–B, đang che hướng chuyền trực tiếp. Học sinh vẽ sơ đồ và đề xuất cách phối hợp, không cần thực hiện vận động để trả lời phiếu. Sơ đồ tĩnh chưa cho biết tốc độ, thời điểm và kỹ thuật.',
 'hoat-dong-trai-nghiem':'Dự án góc xanh giả định: ngân sách 600 điểm, tối đa 180 phút công việc. Hạng mục (chi phí,phút): cây (220,35), chậu mới (180,30), tận dụng chậu (40,55), nhãn (45,35), lịch chăm sóc (10,20), trang trí bảng (130,60). Chậu mới/tận dụng là phương án thay thế; nhãn phụ thuộc việc chọn cây. Không dùng dữ liệu để gán nghề cố định.',
}

def quiz_md(s):
    parts=[]
    for i,(q,opts,answer,why) in enumerate(QUIZZES[s['slug']],1):
        parts += [f'### Câu {i} · 1 điểm\n{q}\n'+'\n'.join(f'{chr(65+j)}. {v}' for j,v in enumerate(opts))]
    parts += ['## Phần tự luận / thực hành · 7 điểm']
    for i,(task,points) in enumerate(zip(s['worksheet'],[2,2,3]),4):
        parts += [f'### Câu {i} · {points} điểm\n{task}']
    parts += ['## Đáp án và hướng dẫn chấm (tách khỏi bản phát học sinh)']
    for i,(_,_,a,why) in enumerate(QUIZZES[s['slug']],1):parts += [f'- Câu {i}: {chr(65+a)}. {why}']
    parts += [f'- Câu 4: 1 điểm cho minh chứng phù hợp nhiệm vụ; 1 điểm cho giải thích có căn cứ. Đối chiếu: {s["criteria"][0]}',f'- Câu 5: 1 điểm cho thao tác/lập luận đúng; 1 điểm cho bước kiểm tra. Đối chiếu: {s["criteria"][1]}',f'- Câu 6: 1 điểm cho đề xuất hoặc kết luận; 1 điểm cho lý do; 1 điểm cho điều kiện/giới hạn hoặc cách tự sửa. Đối chiếu: {s["criteria"][2]}', '\n## Tham chiếu nội dung cho giáo viên\n'+s['expected'], '\n## Lưu ý thẩm định\n'+s['check']]
    return '\n\n'.join(parts)

def sample(s,job):
    topic=s['product'];goals='\n'.join('- '+v for v in s['goals']);criteria='\n'.join('- '+v for v in s['criteria'])
    if job=='giao-an':
        return f'''# Kế hoạch bài dạy minh họa · {s['name']}
## Chủ đề: {topic}
{s['level']} · {s['minutes']} phút. Mục tiêu cần được giáo viên đối chiếu bài và chương trình đang dạy.
## Mục tiêu và minh chứng
{goals}
Minh chứng nộp: phiếu ba nhiệm vụ, kết quả thao tác hoặc bản vẽ, một ghi chú đã sửa gì và vì sao.
## Chuẩn bị
Giáo viên thử sản phẩm, kiểm tra nguồn và tham chiếu. Mỗi cặp có một thiết bị hoặc bộ giấy. Chuẩn bị: {s['offline']}
## Chuỗi hoạt động
'''+ '\n\n'.join(f'### {t}\nGiáo viên: {v}\nHọc sinh: ghi dự đoán, thực hiện phần việc và để lại minh chứng. Giáo viên thu một mẫu để hỏi lại lý do.' for t,v in s['steps'])+f'''
## Phiếu thực hành
'''+ '\n'.join(f'{i+1}. {v}' for i,v in enumerate(s['worksheet']))+f'''
## Điểm dừng đánh giá
{criteria}
Nếu chưa đạt, chỉ rõ minh chứng thiếu và cho sửa một bước trước khi tiếp tục. Phân biệt thao tác đúng với giải thích có căn cứ.
## Phân hóa
Hỗ trợ: {s['support']}
Mở rộng: {s['stretch']}
## Dự kiến ngộ nhận và cách xử lý
{s['misconception']}
Giáo viên yêu cầu chỉ lại chứng cứ hoặc thử một ca thay đổi điều kiện; không chỉ đọc đáp án.
## Ghi nhận sau tiết dạy
Ghi nhiệm vụ nào tạo được minh chứng, lỗi nào còn lặp lại và một điều sẽ điều chỉnh. Chưa có dữ liệu thực nghiệm ở bản mẫu này.'''
    if job=='bai-giang':
        slides=[('Đặt vấn đề',s['challenge'],'Dùng một hình từ sản phẩm đặc trưng; giữ câu hỏi lớn, chưa hiện đáp án.'),('Dự đoán trước khi thử',s['questions'][0],'Cho 60 giây viết riêng rồi trao đổi theo cặp.'),('Điểm tựa kiến thức',s['goals'][0],'Minh họa bằng biểu diễn của môn. Chỉ ra phần học sinh cần quan sát; không chép nguyên giáo trình.'),('Thử có bằng chứng',s['worksheet'][0],'Mở sản phẩm ở trang môn hoặc dùng bản giấy. Giáo viên dừng ở một quyết định để hỏi lý do.'),('Đối chiếu và giải thích',s['questions'][1],'Chọn hai bài có cách làm khác; yêu cầu chỉ ra bằng chứng cho từng cách.'),('Một ngộ nhận cần sửa',s['misconception'],'Chỉ hiện ngộ nhận sau khi học sinh đã thử. Dùng phản ví dụ hoặc dữ liệu để sửa.'),('Chuyển giao',s['worksheet'][2],'Thay một điều kiện hoặc bối cảnh. Không chỉ lặp lại thao tác vừa làm.'),('Phiếu ra khỏi lớp',s['questions'][2],'Thu một kết luận, một bằng chứng và một giới hạn. Dùng kết quả để thiết kế lượt học sau.')]
        return '# Storyboard 8 trang · '+topic+'\n\n'+'\n\n'.join(f'## Trang {i+1}: {title}\nNội dung trên trang: {body}\nGhi chú tổ chức: {note}\nPhép kiểm: chữ đủ lớn, một ý chính, hình giải thích đúng nội dung, không tràn khung.' for i,(title,body,note) in enumerate(slides))+'\n\n## Tư liệu để kiểm tra nội dung\n'+s['expected']+'\n\nKhông công bố tác động học tập từ một storyboard. Khi tạo PPTX, xem từng trang ở kích thước trình chiếu, kiểm tra font, công thức và nguồn.'
    if job=='tro-choi':
        return f'''# Trò chơi · Ba thẻ thử thách {s['name']}
## Mục đích
Làm rõ một quyết định và giải thích ngộ nhận trong chủ đề “{topic}”.
## Tổ chức
Nhóm 3–4 người; một người đọc, một người chọn, một người yêu cầu bằng chứng, đổi vai mỗi thẻ. Thời lượng gợi ý 10–12 phút. Có thể bấm ba thẻ ngay trong chuyên trang hoặc dùng giấy.
## Luật
Mỗi lượt: đọc câu → thống nhất lựa chọn → giải thích trước khi mở phản hồi → sửa lời giải. Ghi 1 điểm lựa chọn và 1 điểm giải thích có căn cứ cho mỗi thẻ; điểm trò chơi không quy đổi thành điểm kiểm tra. Chấp nhận cách diễn đạt khác nếu đúng kiến thức.
## Ba thẻ và phản hồi cho người điều phối
'''+ '\n\n'.join(f'### Thẻ {i+1}\n{q}\n'+'\n'.join(f'{chr(65+j)}. {v}' for j,v in enumerate(opts))+f'\nĐáp án tham chiếu: {chr(65+a)}.\nVì sao: {why}' for i,(q,opts,a,why) in enumerate(QUIZZES[s['slug']]))+f'''
## Lượt chuyển giao
Nhóm tự tạo thẻ thứ tư dựa trên câu hỏi “{s['questions'][2]}”. Nhóm khác thử và tìm một cách hiểu sai có thể xảy ra.
## Nghiệm thu
Mọi phương án sai có lý do; lời giải được kiểm tra độc lập; không dùng mẹo chữ thay kiến thức; thử với một nhóm trước khi triển khai cả lớp.'''
    if job=='kiem-tra':
        return f'''# Phiếu kiểm tra minh họa · {s['name']}
## Phạm vi và cách dùng
Chủ đề: {topic}. Phiếu nhỏ minh họa thang 10 điểm, không phải đề thi chuẩn hóa hoặc đề kiểm tra định kỳ đã thẩm định. Giáo viên chốt mục tiêu, thời lượng và yêu cầu riêng của đơn vị trước khi dùng.
## Ngữ liệu và dữ kiện được cung cấp
{EXAM_INPUTS[s['slug']]}
## Ma trận thiết kế nhỏ
- Câu 1–3: ba câu lựa chọn, tổng 3 điểm; kiểm tra khái niệm và tình huống ngắn.
- Câu 4: nhiệm vụ đầu của phiếu thực hành, 2 điểm; yêu cầu minh chứng.
- Câu 5: nhiệm vụ thứ hai, 2 điểm; yêu cầu kiểm tra hoặc giải thích.
- Câu 6: nhiệm vụ chuyển giao, 3 điểm; kết luận có lý do và giới hạn.
Các dòng này mô tả thiết kế mẫu, không gán tỷ lệ bắt buộc hay mã chỉ báo chính thức.
## Bản câu hỏi
'''+quiz_md(s)
    if job=='phan-hoi':
        return f'''# Ca phản hồi và phân hóa · {s['name']}
## Bài làm hư cấu để luyện phản hồi
“{WEAK[s['slug']]}”
Đây là câu trả lời tự biên soạn, không phải dữ liệu học sinh thật.
## Đọc minh chứng trước khi phản hồi
Điều quan sát được: bài đã chọn một kết luận nhưng có bước nhảy hoặc giả định chưa được kiểm tra. Giáo viên đối chiếu ngộ nhận cụ thể: {s['misconception']}
## Phản hồi theo ba nhịp
1. Nêu điểm đã có: “Em đã đưa ra một lựa chọn để chúng ta cùng kiểm tra.” Không khen điều kiến thức sai.
2. Chỉ chỗ cần xem lại: “Hãy đối chiếu nhận định của em với câu hỏi này: {s['questions'][0]}”. Yêu cầu chỉ phép tính, câu nguồn, vị trí hoặc dữ liệu phù hợp môn.
3. Giao việc sửa: “Làm lại phần sau và viết một câu giải thích điều em đã đổi: {s['worksheet'][1]}”. Chưa viết thay toàn bộ bài.
## Hai mức giàn đỡ cùng mục tiêu
- Cần hỗ trợ: {s['support']}
- Đã làm được: {s['stretch']}
## Mẫu tham chiếu sau khi học sinh đã sửa
{s['expected']}
## Kiểm tra lần sửa
{criteria}
Ghi minh chứng trước và sau của từng tiêu chí. Không suy đoán động cơ, danh tính tác giả hay kết luận gian lận từ cách viết; giáo viên quyết định phản hồi cuối cùng.'''
    return f'''# Đề cương sáng kiến minh họa · {s['name']}
## Tên đề xuất
Tổ chức hoạt động “{topic}” để hỗ trợ học sinh giải thích bằng chứng trong học tập {s['name']}.
## Trạng thái hồ sơ
Đây là đề cương và kế hoạch thu minh chứng; chưa có số liệu triển khai, kết quả hay khẳng định hiệu quả. Không nộp như báo cáo sáng kiến đã thực hiện.
## Vấn đề thực hành cần khảo sát
Ngộ nhận giả định để khảo sát: {s['misconception']}
Cần giáo viên xác nhận tần suất bằng bài làm hoặc quan sát thực tế, không coi tình huống này là dữ kiện của lớp.
## Câu hỏi cải tiến
Sau chuỗi dự đoán – thử – giải thích – sửa, học sinh thể hiện tốt hơn tiêu chí nào: “{s['criteria'][0]}” và “{s['criteria'][2]}”? Điều kiện nào làm hoạt động khó triển khai?
## Giải pháp dự kiến
Giữ cùng mục tiêu và tiêu chí; dùng sản phẩm của môn để học sinh tạo minh chứng, phản hồi theo câu hỏi rồi tự sửa. Hỗ trợ: {s['support']}
## Kế hoạch bốn tuần
- Tuần 1: chốt mục tiêu, xin góp ý đồng nghiệp, thiết kế hai nhiệm vụ tương đương và thử độ rõ câu hỏi. Thu bài đầu vào đã ẩn danh khi có quy trình phù hợp.
- Tuần 2: tổ chức hoạt động với dự đoán riêng, thử theo nhóm, giải thích có căn cứ; lưu nhật ký thời gian và điều kiện.
- Tuần 3: phản hồi một lỗi trọng tâm, cho sửa rồi chuyển sang nhiệm vụ tương đương; ghi mức hỗ trợ thực tế.
- Tuần 4: đối chiếu minh chứng theo cùng rubric, mời đồng nghiệp đọc một phần bài; ghi trường hợp tiến bộ, chưa đổi và giảm.
## Bảng chỉ báo và công cụ
- Đúng nội dung: tiêu chí “{s['criteria'][0]}”; công cụ: bài làm và phiếu rubric trước/sau; dữ liệu hiện tại: chưa thu thập.
- Giải thích/chuyển giao: tiêu chí “{s['criteria'][2]}”; công cụ: câu tự luận hoặc nhiệm vụ tương đương; dữ liệu hiện tại: chưa thu thập.
- Khả thi: số lượt cần hỗ trợ, thời gian, lỗi thiết bị; công cụ: nhật ký quan sát; dữ liệu hiện tại: chưa thu thập.
## Phân tích dự kiến
Giữ nhóm đủ dữ liệu ghép theo mã ẩn danh, báo rõ trường hợp thiếu. So sánh phân bố mức và trích minh chứng trước/sau đã được phép dùng. Không tự quy thay đổi thành tác động nhân quả; cân nhắc khác biệt nhiệm vụ, mức hỗ trợ và người chấm. Không tạo p-value, tỷ lệ hay số người khi chưa có dữ liệu.
## Bằng chứng cần lưu
Mục tiêu đã đối chiếu, phiên bản học liệu, rubric, bài làm ẩn danh theo quy trình, nhật ký, ghi chú đồng nghiệp và bảng dữ liệu nguồn. AI được dùng để dự thảo/kiểm tra cấu trúc, không tạo dữ liệu thực nghiệm.
## Phương án thực hiện khi thiếu thiết bị
{s['offline']}
## Nghiệm thu trước khi triển khai
Xác nhận vấn đề có thật; câu hỏi đo được; công cụ phù hợp môn; kế hoạch bảo vệ dữ liệu và quyền sử dụng rõ; hiệu quả chỉ báo cáo sau khi có minh chứng.'''

def workflow(s,job,label,route,deliverable):
    slug=s['slug'];special=SPECIAL[slug]
    task_directives={
      'giao-an':'Viết kế hoạch đủ chuỗi hoạt động. Mỗi hoạt động có mục tiêu nhỏ, giao việc của giáo viên, việc học sinh làm, sản phẩm, câu hỏi, thời lượng, điểm dừng đánh giá và cách hỗ trợ. Tổng thời lượng phải khớp. Không gán mã yêu cầu cần đạt chưa được cung cấp.',
      'bai-giang':'Thiết kế storyboard 8 trang, mỗi trang một ý và một biểu diễn có tác dụng giải thích. Mỗi trang có nội dung ngắn, mô tả hình, lời giảng, câu hỏi tương tác, nguồn và phép kiểm tràn chữ. Có trang chuyển giao và phiếu ra khỏi lớp. Nếu xuất PowerPoint, công thức và chữ phải chỉnh sửa được.',
      'tro-choi':'Viết luật chơi 10–12 phút, ba thẻ mẫu và phản hồi giải thích từng phương án. Mỗi câu có căn cứ đúng/sai rõ; có lượt học sinh tự tạo thẻ và trường hợp cần thảo luận. Không dùng điểm vui để tự kết luận năng lực.',
      'kiem-tra':'Lập ma trận nhỏ theo mục tiêu được cung cấp, tạo bản câu hỏi tách đáp án. Mẫu minh họa có ba câu lựa chọn × 1 điểm và ba câu thực hành/tự luận 2–2–3 điểm; thay cấu trúc khi yêu cầu thực tế khác. Mỗi câu có đáp án, hướng dẫn chấm từng phần và lỗi dễ gặp. Làm độc lập lại câu hỏi trước khi chốt; không tự khẳng định phù hợp quy định kiểm tra định kỳ.',
      'phan-hoi':'Chỉ phản hồi điều thấy trong bài đã cung cấp. Nêu một điểm có căn cứ, một chỗ cần sửa và một việc làm tiếp; không viết thay toàn bộ bài. Đưa hai mức giàn đỡ cùng mục tiêu, tiêu chí quan sát lần sửa và một ví dụ phản hồi không nên dùng.',
      'sang-kien':'Tạo đề cương sáng kiến với vấn đề cần xác nhận, câu hỏi cải tiến, giải pháp, kế hoạch bốn tuần, chỉ báo, công cụ và phân tích dự kiến. Ghi rõ chưa có dữ liệu khi chưa triển khai. Không tạo số liệu, hiệu quả, tỷ lệ, trích dẫn, p-value hoặc thành tích; không viết đề cương như báo cáo đã hoàn thành.',
    }
    source='\n'.join(f'- {t}: {u}' for t,u in s['sources']) or '- Ngữ liệu và tình huống tự biên soạn của bộ học liệu; không gán cho tác giả hoặc nguồn khác.'
    p=f'''VAI TRÒ VÀ SẢN PHẨM
Bạn hỗ trợ giáo viên {s['name']} THCS tạo “{label}”. Giáo viên thẩm định và quyết định sử dụng.

BỐI CẢNH ĐÃ ĐIỀN CỦA MẪU
Chủ đề: {s['product']}
Đối tượng gợi ý: {s['level']}; bài học gốc khoảng {s['minutes']} phút. Đây là ví dụ, không phải xác nhận chương trình cho mọi lớp.
Vấn đề: {s['challenge']}
Mục tiêu minh họa:
'''+ '\n'.join('- '+g for g in s['goals'])+f'''

DỮ LIỆU VÀ NGUỒN MẪU
{s['expected']}
{source}
Khi chuyển sang bài khác, tôi sẽ cung cấp mục tiêu đã đối chiếu, ngữ liệu được phép dùng và điều kiện lớp. Nếu thiếu dữ kiện quyết định đáp án hoặc an toàn, hãy hỏi, không tự bịa.

YÊU CẦU ĐẦU RA RIÊNG
{task_directives[job]}

ĐẶC THÙ MÔN CẦN GIỮ
'''+ '\n'.join('- '+v for v in special[2])+f'''

MINH CHỨNG VÀ PHÉP KIỂM
'''+ '\n'.join('- '+v for v in s['criteria'])+f'''
Ngộ nhận phải xử lý: {s['misconception']}
Giới hạn cần nêu: {s['check']}

HỖ TRỢ VÀ CHUYỂN GIAO
Hỗ trợ: {s['support']}
Mở rộng: {s['stretch']}
Bản giấy: {s['offline']}

TỰ THẨM ĐỊNH TRƯỚC KHI TRẢ LỜI
Tính lại hoặc đối chiếu đáp án; phân biệt dữ liệu thật/giả định và điều đã xác minh/chưa xác minh. Nêu lỗi có thể xảy ra và cách sửa. Không đưa dữ liệu nhận diện, tự chấm năng lực, phát hiện gian lận hoặc chứng nhận hiệu quả. Trả về một bản dùng được, không chỉ liệt kê đề mục.
'''
    specifics={
     'giao-an':('Lấy ba mục tiêu và phiếu ba nhiệm vụ của mẫu làm đầu vào.','Mỗi hoạt động phải có sản phẩm quan sát được và tổng phút khớp tiết học.','Thử một câu giao việc với đồng nghiệp: họ có biết phải làm gì và nộp gì không?'),
     'bai-giang':('Chuẩn bị nội dung cốt lõi, hình/sơ đồ được phép dùng và nhiệm vụ chuyển giao.','Đối chiếu tám trang với mục tiêu; cắt chữ, giữ hình giải thích và lời giảng trong ghi chú.','Mở trình chiếu, kiểm tra từng trang ở xa màn hình: chữ, công thức, nhãn hình và nguồn.'),
     'tro-choi':('Chốt kiến thức muốn làm rõ, số người, thời lượng và cách phản hồi.','Tự giải từng thẻ, giải thích vì sao phương án nhiễu có vẻ hợp lý nhưng chưa đúng.','Chơi thử một lượt: luật có mơ hồ, có bạn đứng ngoài, có thể đoán chỉ nhờ mẹo chữ không?'),
     'kiem-tra':('Chốt phạm vi, mục tiêu, thời lượng và hình thức kiểm tra thực tế trước khi tạo câu.','Giải độc lập mọi câu, kiểm tổng điểm và độ rõ hướng dẫn; tách đáp án khỏi bản học sinh.','Nhờ đồng nghiệp đọc một câu và chấm cùng một mẫu; sửa chỗ gây hiểu khác nhau.'),
     'phan-hoi':('Dùng ca hư cấu bên dưới hoặc bài đã ẩn danh theo quy trình của giáo viên.','Đánh dấu câu/chi tiết thật sự có trong bài; chỉ phản hồi lỗi có minh chứng.','Đọc phản hồi như học sinh: có biết việc tiếp theo phải sửa và cách biết mình đã sửa đúng không?'),
     'sang-kien':('Ghi vấn đề cần xác nhận và các minh chứng sẵn có; để trạng thái chưa thu thập nếu chưa có.','Đối chiếu câu hỏi, giải pháp, chỉ báo và công cụ; xóa mọi kết quả AI tự suy đoán.','Nhờ đồng nghiệp phản biện kế hoạch: đo điều gì, so sánh có công bằng và có thể làm trong điều kiện lớp không?'),
    }[job]
    steps=[('Chuẩn bị đầu vào',specifics[0]+' Môn này cần lưu ý: '+special[2][0]),('Điền bối cảnh và đọc prompt','Chỉnh lớp, mục tiêu, thời lượng/thiết bị và nguồn trong khung bên cạnh. Giữ bản mẫu nếu chỉ luyện thử; khi đổi bài, kiểm tra lại toàn bộ ví dụ và đáp án cũ.'),('Tạo bản đầu trong công cụ AI','Sao chép prompt đã điền sang công cụ AI giáo viên lựa chọn. Yêu cầu trả trọn sản phẩm theo định dạng; giữ phiên bản đầu để biết đã sửa gì. Trang này chỉ soạn prompt và hiển thị mẫu biên soạn sẵn.'),('Thẩm định chuyên môn',specifics[1]+' '+s['check']),('Thử và yêu cầu sửa',specifics[2]+' Gửi lại một lỗi cụ thể, căn cứ và tiêu chí cần đạt thay vì chỉ nói “hay hơn”.'),('Hoàn thiện để dùng','Tách bản giáo viên/học sinh khi phù hợp. Kiểm tra font, nguồn, bố cục, khả năng in; tải bản cuối và ghi chú vai trò AI. Dùng điểm dừng đánh giá để điều chỉnh sau tiết học.')]
    return dict(id=job,label=label,route=route,deliverable=deliverable,title=f'{label} · {s["product"]}',directive=task_directives[job],prompt=p,steps=steps,sample=sample(s,job),quiz=QUIZZES[slug] if job=='tro-choi' else [],checks=[specifics[1],s['check'],'Đọc lại bản cuối sau khi dán sang công cụ đích; giáo viên quyết định sử dụng.'])

def all_workflows(subjects):
    result = {s['slug']:dict(special=dict(title=SPECIAL[s['slug']][0],route=SPECIAL[s['slug']][1],tips=SPECIAL[s['slug']][2]),jobs=[workflow(s,*j) for j in JOBS]) for s in subjects}

    for j in result['toan']['jobs']:
        for old,new in [("A = 12 + 5x",r"$A=12+5x$"),("B = 24 + 3x",r"$B=24+3x$"),("B = 24 + 5x",r"$B=24+5x$")]:
            j['sample']=j['sample'].replace(old,new)
    return result
