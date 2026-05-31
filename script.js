// 제공해주신 기상청 초단기실황 API URL
const apiUrl = "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getUltraSrtNcst?serviceKey=87e71443dc95e49e85115675d5db806508d28edaf7d6047ba5b6469592adf999&pageNo=1&numOfRows=1000&dataType=JSON&base_date=20260531&base_time=1500&nx=58&ny=119";

async function getLiveWeather() {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error("정상적인 API 응답을 받지 못했습니다.");
        }

        const data = await response.json();
        
        // 공공데이터포털 자체 에러 발생 여부 검증
        if (!data.response || data.response.header.resultCode !== "00") {
            const errorMsg = data.response ? data.response.header.resultMsg : "인증키 또는 파라미터 에러";
            throw new Error(errorMsg);
        }

        const items = data.response.body.items.item;
        
        // 카테고리별 데이터를 매핑할 객체 생성
        const weatherMap = {};
        items.forEach(item => {
            weatherMap[item.category] = item.obsrValue;
        });

        // 화면에 데이터 출력
        renderWeather(weatherMap);

    } catch (error) {
        console.error("날씨 호출 오류:", error);
        document.getElementById("loading").innerHTML = `
            <p style="color: #e17055; font-weight: bold;">⚠️ 데이터를 불러오지 못했습니다.</p>
            <p style="font-size: 12px; margin-top: 5px;">(${error.message})</p>
        `;
    }
}

function renderWeather(data) {
    // 1. 발표 시각 가공 (1500 -> 15시 00분)
    const rawTime = apiUrl.match(/base_time=(\d{4})/)[1]; 
    const formattedTime = `${rawTime.substring(0, 2)}:${rawTime.substring(2, 4)}`;
    document.getElementById("base-time").innerText = formattedTime;

    // 2. 기온 입력 (T1H)
    document.getElementById("temp").innerText = data.T1H;

    // 3. 강수형태(PTY)에 따른 상태 텍스트 분기
    const pty = parseInt(data.PTY);
    let status = "맑음 또는 흐림 🌤️";
    if (pty === 1) status = "비가 내려요 🌧️";
    else if (pty === 2) status = "비나 눈이 와요 🌨️";
    else if (pty === 3) status = "눈이 내려요 ❄️";
    else if (pty === 5) status = "빗방울이 떨어집니다 💧";
    else if (pty === 6) status = "진눈깨비가 날려요 🌨️";
    else if (pty === 7) status = "눈발이 날려요 ❄️";
    document.getElementById("status").innerText = status;

    // 4. 습도(REH), 강수량(RN1), 풍속(WSD) 설정
    document.getElementById("humidity").innerText = data.REH;
    
    const rainVal = data.RN1;
    document.getElementById("rain").innerText = (rainVal === "0" || rainVal === "강수없음") ? "없음" : `${rainVal}mm`;
    
    document.getElementById("wind").innerText = data.WSD;

    // 5. 로딩창 숨기고 카드 보이기
    document.getElementById("loading").classList.add("hidden");
    document.getElementById("weather-card").classList.remove("hidden");
}

// 웹페이지 로드가 완료되면 날씨 함수 호출
window.addEventListener("DOMContentLoaded", getLiveWeather);
