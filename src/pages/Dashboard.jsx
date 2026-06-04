import { useEffect, useState } from "react";
import Card from "../components/Card";
import Chart from "../components/Chart";
import Header from "../components/Header"; 
import Footer from "../components/Footer"; 

function Dashboard() {
  // 모바일 가로 모드 안내 창 노출 여부를 제어하는 로컬 상태
  const [showNotice, setShowNotice] = useState(false);

  const [sensorData, setSensorData] = useState({
    temperature: "-",
    humidity: "-",
    avg_10min_humidity: "-",
    temp_diff_5min: "-",
    humidity_diff_5min: "-",
    status: "-",
  });

  const fetchSensorData = async () => {
    try {
      const response = await fetch("/data");

      if (!response.ok) {
        throw new Error(`서버 오류: ${response.status}`);
      }

      const data = await response.json();
      console.log("실제 센서 데이터:", data);

      setSensorData({
        temperature: data.temperature ?? "-",
        humidity: data.humidity ?? "-",
        avg_10min_humidity: data.avg_10min_humidity ?? "-",
        temp_diff_5min: data.temp_diff_5min ?? "-",
        humidity_diff_5min: data.humidity_diff_5min ?? "-",
        status: data.status ?? "-",
      });
    } catch (error) {
      console.error("센서 데이터 불러오기 실패:", error);
    }
  };

  // 모바일 진입 및 세로 모드 실시간 센싱을 위한 useEffect
  useEffect(() => {
    const orientationQuery = window.matchMedia("(pointer: coarse) and (orientation: portrait)");

    const handleOrientationChange = (e) => {
      if (e.matches) {
        setShowNotice(true);
      } else {
        setShowNotice(false); 
      }
    };

    if (orientationQuery.matches) {
      setShowNotice(true);
    }

    orientationQuery.addEventListener("change", handleOrientationChange);
    
    return () => orientationQuery.removeEventListener("change", handleOrientationChange);
  }, []);

  useEffect(() => {
    fetchSensorData();

    const interval = setInterval(fetchSensorData, 60000);

    return () => clearInterval(interval);
  }, []);

  // 5분 전 데이터와 비교하여 trend(상승/하강) 값을 결정하는 함수
  const getTrend = (diff) => {
    const numDiff = parseFloat(diff);
    if (isNaN(numDiff)) return null; 
    if (numDiff > 0) return "up";
    if (numDiff < 0) return "down";
    return null; 
  };

  const cards = [
    {
      title: "Now Temp",
      value: sensorData.temperature,
      unit: "°C",
      trend: getTrend(sensorData.temp_diff_5min), // 실시간 diff 값 연동
    },
    {
      title: "Now Humi",
      value: sensorData.humidity,
      unit: "%",
      trend: getTrend(sensorData.humidity_diff_5min), // 실시간 diff 값 연동
    },
    {
      title: "10min Avg Humi",
      value: sensorData.avg_10min_humidity,
      unit: "%",
    },
    {
      title: "Status",
      value: sensorData.status,
      unit: "",
      status: sensorData.status, // 실시간 status 배경색 연동
    },
  ];

  return (
    <div className="flex flex-col min-h-screen relative">
      
      {showNotice && (
        <div className="fixed top-4 left-4 right-4 z-[9999] bg-[color:var(--color-bgs)] px-5 py-4 rounded-2xl shadow-2xl flex justify-between items-center border border-white/20 backdrop-blur-md bg-opacity-95 transition-all duration-300">
          <div className="flex items-center gap-3 text-base md:text-lg font-medium">
            <span>🔄</span>
            <span>원활한 차트 조회를 위해 <strong>모바일 가로 모드(Landscape)</strong> 조회를 권장합니다.</span>
          </div>
          <button 
            onClick={() => setShowNotice(false)} 
            className="ml-4 font-bold text-xl p-1 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 active:bg-white/30 transition"
          >
            ✕
          </button>
        </div>
      )}

      <Header />

      <main className="flex-grow flex flex-col items-center pb-[100px] relative w-full">
        
        <div className="
          absolute 
          top-[90px] 
          left-[25px] 
          right-[25px] 
          bottom-0 
          bg-[color:var(--color-bgs)] 
          rounded-t-[40px] 
          -z-10
        "></div>

        <div
          className="
          grid 
          gap-6 
          mt-[115px] 
          w-full 
          max-w-[1200px] 
          px-[50px] 
          justify-center
          grid-cols-1 sm:grid-cols-2 lg:grid-cols-4
          z-10
          "
        >
          {cards.map((card, i) => (
            <Card
              key={i}
              title={card.title}
              value={card.value}
              unit={card.unit}
              trend={card.trend}     
              status={card.status}   
            />
          ))}

          <div
            className="
              w-full
              bg-[var(--color-bg)]
              rounded-2xl shadow-xl 
              p-6
              h-[600px]
              flex items-center justify-center
            "
            style={{ gridColumn: "1 / -1" }}
          >
            <Chart />
          </div>
        </div>
      </main>

      <Footer />
      
    </div>
  );
}

export default Dashboard;