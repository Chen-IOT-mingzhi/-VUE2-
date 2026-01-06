// config/api.js
// API配置管理文件

const API_CONFIG = {
  // 基础配置
  BASE_URL: "http://api.nlecloud.com",
  DEVICE_ID: "1380918", // 统一设备ID
  
  // 完整的API URL（按照您的要求）
  FULL_APIS: {
    // 环境监测数据
    wenduAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_wendu",
    shiduAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_shidu",
    shuijinAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_sh",
    eryanghuatanAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_eryanghuatan2",
    dingwantiqichuanganqiAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=dingwan",
    zaoyinAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_zaoyin",
    
    // 设备状态查询API
    diandongtuiganqianjinAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_qianjin",
    diandongtuiganhoutuiAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_houtui",
    jingshidengAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_jingshideng",
    paifengshanAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_paifengshan",
    zhaomingdengAPI: "http://api.nlecloud.com/devices/1380918/datas?apitags=M_dengpao",
    
    // 设备控制API（POST请求）
    CMD_API_BASE: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=",
    
    // 具体的控制命令URL
    CMD_wenduAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_wendu",
    CMD_shiduAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_shidu",
    CMD_shuijinAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_sh",
    CMD_eryanghuatanAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_eryanghuatan2",
    CMD_dingwantiqichuanganqiAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=dingwan",
    CMD_zaoyinAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_zaoyin",
    CMD_diandongtuiganqianjinAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_qianjin",
    CMD_diandongtuiganhoutuiAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_houtui",
    CMD_jingshidengAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_jingshideng",
    CMD_paifengshanAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_paifengshan",
    CMD_zhaomingdengAPI: "http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_dengpao"
  },
  
  // 简化的API标签（便于编程使用）
  API_TAGS: {
    // 环境传感器
    TEMPERATURE: "M_wendu",
    HUMIDITY: "M_shidu",
    WATER_SENSOR: "M_sh",
    CO2: "M_eryanghuatan2",
    OXYGEN: "dingwan",
    NOISE: "M_zaoyin",
    
    // 设备控制
    ROD_FORWARD: "M_qianjin",
    ROD_BACKWARD: "M_houtui",
    WARNING_LIGHT: "M_jingshideng",
    FAN: "M_paifengshan",
    LAMP: "M_dengpao"
  },
  
  // 设备友好的名称映射
  DEVICE_NAMES: {
    "M_wendu": "温度传感器",
    "M_shidu": "湿度传感器",
    "M_sh": "水浸传感器",
    "M_eryanghuatan2": "二氧化碳传感器",
    "dingwan": "氧含量传感器",
    "M_zaoyin": "噪音传感器",
    "M_qianjin": "电动推杆前进",
    "M_houtui": "电动推杆后退",
    "M_jingshideng": "警示灯",
    "M_paifengshan": "排风扇",
    "M_dengpao": "照明灯"
  },
  
  // 天气API配置
  WEATHER: {
    API_KEY: "S9aG-l6n0YYU8iaqo",
    LOCATION: "郑州",
    BASE_URL: "https://api.seniverse.com/v3",
    
    // 天气API接口
    ENDPOINTS: {
      CURRENT: "/weather/now.json",      // 当前天气
      DAILY: "/weather/daily.json",      // 天气预报
      HOURLY: "/weather/hourly.json"     // 小时预报
    },
    
    // 完整的天气API URL
    FULL_WEATHER_API: {
      currentWeatherAPI: "https://api.seniverse.com/v3/weather/now.json",
      dailyForecastAPI: "https://api.seniverse.com/v3/weather/daily.json",
      hourlyForecastAPI: "https://api.seniverse.com/v3/weather/hourly.json"
    }
  }
};

// 获取完整URL的方法（如果需要动态拼接）
const getFullApiUrl = (apiPath) => {
  return `${API_CONFIG.BASE_URL}${apiPath}`;
};

// 获取设备控制命令URL
const getCmdApiUrl = (deviceId, apiTag) => {
  return `${API_CONFIG.BASE_URL}/Cmds?deviceId=${deviceId}&apiTag=${apiTag}`;
};

// 获取天气API完整URL
const getWeatherApiUrl = (endpoint) => {
  return `${API_CONFIG.WEATHER.BASE_URL}${endpoint}`;
};

// 根据API标签获取对应的完整URL
const getApiUrlByTag = (apiTag) => {
  const apiMap = {
    "M_wendu": API_CONFIG.FULL_APIS.wenduAPI,
    "M_shidu": API_CONFIG.FULL_APIS.shiduAPI,
    "M_sh": API_CONFIG.FULL_APIS.shuijinAPI,
    "M_eryanghuatan2": API_CONFIG.FULL_APIS.eryanghuatanAPI,
    "dingwan": API_CONFIG.FULL_APIS.dingwantiqichuanganqiAPI,
    "M_zaoyin": API_CONFIG.FULL_APIS.zaoyinAPI,
    "M_qianjin": API_CONFIG.FULL_APIS.diandongtuiganqianjinAPI,
    "M_houtui": API_CONFIG.FULL_APIS.diandongtuiganhoutuiAPI,
    "M_jingshideng": API_CONFIG.FULL_APIS.jingshidengAPI,
    "M_paifengshan": API_CONFIG.FULL_APIS.paifengshanAPI,
    "M_dengpao": API_CONFIG.FULL_APIS.zhaomingdengAPI
  };
  return apiMap[apiTag] || null;
};

// 获取控制命令URL
const getCmdUrlByTag = (apiTag) => {
  return `${API_CONFIG.FULL_APIS.CMD_API_BASE}${apiTag}`;
};

export default {
  ...API_CONFIG,
  getFullApiUrl,
  getCmdApiUrl,
  getWeatherApiUrl,
  getApiUrlByTag,
  getCmdUrlByTag
};