<template>
	<view class="container">
		<!-- 顶部标题栏 -->
		<view class="header-bar">
			<text class="header-title">智能设备监控系统</text>
		</view>
		
		<!-- 天气信息区域 -->
		<view class="weather-section card-shadow" v-if="weatherData">
			<view class="section-title">
				<text class="title-icon">🌤️</text>
				<text class="title-text">天气信息</text>
				<button class="refresh-weather-btn" @click="getWeather" size="mini">
					<text class="refresh-icon">🔄</text>
					<text>刷新</text>
				</button>
			</view>
			
			<view class="weather-content">
				<view class="weather-main">
					<text class="city-name">{{ weatherData.location }}</text>
					<text class="weather-temp">{{ weatherData.temperature }}°C</text>
					<text class="weather-condition">{{ weatherData.text }}</text>
				</view>
				
				<view class="weather-details">
					<view class="detail-item">
						<text class="detail-label">体感温度</text>
						<text class="detail-value">{{ weatherData.feels_like }}°C</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">湿度</text>
						<text class="detail-value">{{ weatherData.humidity }}%</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">风力</text>
						<text class="detail-value">{{ weatherData.wind_scale }}级</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">气压</text>
						<text class="detail-value">{{ weatherData.pressure }}hPa</text>
					</view>
				</view>
				
				<!-- 天气预报切换标签 -->
				<view class="forecast-tabs">
					<view class="tab-item" 
						:class="{ active: activeForecastTab === 'today' }"
						@click="switchForecastTab('today')">
						<text>今天</text>
					</view>
					<view class="tab-item" 
						:class="{ active: activeForecastTab === 'tomorrow' }"
						@click="switchForecastTab('tomorrow')">
						<text>明天</text>
					</view>
					<view class="tab-item" 
						:class="{ active: activeForecastTab === 'future' }"
						@click="switchForecastTab('future')">
						<text>未来预报</text>
					</view>
				</view>
				
				<!-- 天气预报内容 -->
				<view class="forecast-content">
					<!-- 今天预报 -->
					<view v-if="activeForecastTab === 'today' && dailyForecasts.length > 0" 
							class="forecast-day">
						<view class="forecast-day-header">
							<text class="forecast-date">{{ formatForecastDate(dailyForecasts[0].date) }}</text>
							<text class="forecast-day-night">白天/夜间</text>
						</view>
						<view class="forecast-day-details">
							<view class="forecast-item">
								<text class="forecast-text">{{ dailyForecasts[0].text_day }}</text>
								<text class="forecast-temp">{{ dailyForecasts[0].high }}° / {{ dailyForecasts[0].low }}°</text>
							</view>
							<view class="forecast-item">
								<text class="forecast-text">{{ dailyForecasts[0].text_night }}</text>
								<view class="forecast-stats">
									<text class="forecast-stat">降水: {{ (dailyForecasts[0].precip * 100) || 0 }}%</text>
									<text class="forecast-stat">湿度: {{ dailyForecasts[0].humidity }}%</text>
									<text class="forecast-stat">风速: {{ dailyForecasts[0].wind_speed }}km/h</text>
								</view>
							</view>
						</view>
					</view>
					
					<!-- 明天预报 -->
					<view v-if="activeForecastTab === 'tomorrow' && dailyForecasts.length > 1" 
							class="forecast-day">
						<view class="forecast-day-header">
							<text class="forecast-date">{{ formatForecastDate(dailyForecasts[1].date) }}</text>
							<text class="forecast-day-night">白天/夜间</text>
						</view>
						<view class="forecast-day-details">
							<view class="forecast-item">
								<text class="forecast-text">{{ dailyForecasts[1].text_day }}</text>
								<text class="forecast-temp">{{ dailyForecasts[1].high }}° / {{ dailyForecasts[1].low }}°</text>
							</view>
							<view class="forecast-item">
								<text class="forecast-text">{{ dailyForecasts[1].text_night }}</text>
								<view class="forecast-stats">
									<text class="forecast-stat">降水: {{ (dailyForecasts[1].precip * 100) || 0 }}%</text>
									<text class="forecast-stat">湿度: {{ dailyForecasts[1].humidity }}%</text>
									<text class="forecast-stat">风速: {{ dailyForecasts[1].wind_speed }}km/h</text>
								</view>
							</view>
						</view>
					</view>
					
					<!-- 未来预报（显示多天） -->
					<view v-if="activeForecastTab === 'future'" class="forecast-future">
						<view class="forecast-future-list">
							<view v-for="(forecast, index) in futureForecasts" 
								:key="index" 
								class="forecast-future-item">
								<text class="future-date">{{ formatFutureDate(forecast.date) }}</text>
								<text class="future-day">{{ getWeekday(forecast.date) }}</text>
								<text class="future-weather">{{ forecast.text_day }}</text>
								<text class="future-temp">{{ forecast.high }}° / {{ forecast.low }}°</text>
							</view>
						</view>
					</view>
				</view>
				
				<view class="weather-update">
					<text class="update-time">更新: {{ weatherData.last_update }}</text>
				</view>
			</view>
		</view>
		
		<!-- 设备控制区域 -->
		<view class="control-section card-shadow">
			<view class="section-title">
				<text class="title-icon">⚙️</text>
				<text class="title-text">设备控制面板</text>
			</view>
			
			<!-- 警示灯控制 -->
			<view class="control-item">
				<view class="device-header">
					<text class="device-name">警示灯</text>
					<text class="status-text" :class="warningLightStatus ? 'status-on' : 'status-off'">
						{{ warningLightStatus ? '开启' : '关闭' }}
					</text>
				</view>
				<switch :checked="warningLightStatus" @change="switchWarningLight" color="#ff7900" />
			</view>

			<!-- 排风扇控制 -->
			<view class="control-item">
				<view class="device-header">
					<text class="device-name">排风扇</text>
					<text class="status-text" :class="fanStatus ? 'status-on' : 'status-off'">
						{{ fanStatus ? '开启' : '关闭' }}
					</text>
				</view>
				<switch :checked="fanStatus" @change="switchFan" color="#4cd964" />
			</view>

			<!-- 灯泡控制 -->
			<view class="control-item">
				<view class="device-header">
					<text class="device-name">灯泡</text>
					<text class="status-text" :class="lampStatus ? 'status-on' : 'status-off'">
						{{ lampStatus ? '开启' : '关闭' }}
					</text>
				</view>
				<switch :checked="lampStatus" @change="switchLamp" color="#ffd700" />
			</view>

			<!-- 电动推杆控制 -->
			<view class="control-item electric-rod">
				<view class="device-header">
					<text class="device-name">电动推杆</text>
					<text class="status-text" :class="electricRodStatusClass">
						{{ electricRodStatus }}
					</text>
				</view>
				<view class="rod-buttons-horizontal">
					<button class="rod-btn forward" @click="moveForward" 
							:disabled="currentOperation === 'forward'">
						<text class="btn-icon">▶️</text>
						<text>前进</text>
					</button>
					<button class="rod-btn stop" @click="stopElectricRod"
							:disabled="electricRodStatus === '停止' && !isRodOperating">
						<text class="btn-icon">⏹️</text>
						<text>停止</text>
					</button>
					<button class="rod-btn backward" @click="moveBackward"
							:disabled="currentOperation === 'backward'">
						<text class="btn-icon">◀️</text>
						<text>后退</text>
					</button>
				</view>
			</view>
		</view>

		<!-- 环境监测区域 -->
		<view class="data-section card-shadow">
			<view class="section-title">
				<text class="title-icon">📊</text>
				<text class="title-text">环境监测数据</text>
			</view>
			
			<view class="data-grid">
				<view class="data-item">
					<text class="item-label">氧含量</text>
					<text class="item-value">{{ oxygenData }}</text>
					<text class="item-unit">%</text>
				</view>
				
				<view class="data-item">
					<text class="item-label">二氧化碳</text>
					<text class="item-value">{{ co2Data }}</text>
					<text class="item-unit">ppm</text>
				</view>
				
				<view class="data-item" :class="{ warn: waterData === '警告' }">
					<text class="item-label">水浸状态</text>
					<text class="item-value">{{ waterData }}</text>
				</view>
				
				<view class="data-item">
					<text class="item-label">温度</text>
					<text class="item-value">{{ tempData }}</text>
					<text class="item-unit">℃</text>
				</view>
				
				<view class="data-item">
					<text class="item-label">湿度</text>
					<text class="item-value">{{ humiData }}</text>
					<text class="item-unit">%</text>
				</view>
				
				<view class="data-item">
					<text class="item-label">噪音</text>
					<text class="item-value">{{ noiseData }}</text>
					<text class="item-unit">dB</text>
				</view>
			</view>
			
			<button class="refresh-btn" @click="getAllData">
				<text class="refresh-icon">🔄</text>
				<text>刷新数据</text>
			</button>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				// 设备状态数据
				warningLightStatus: false,
				fanStatus: false,
				lampStatus: false,
				electricRodStatus: '停止',
				isRodOperating: false,
				isRefreshing: false,
				refreshTimer: null,
				retryCount: 0,
				stableCount: 0,
				requiredStableCount: 2,
				maxRetryCount: 30,
				currentOperation: null,
				statusCheckTimer: null,
				isOperationInterrupted: false,
				deviceId: "1369327",
				at: "",
				
				// 环境监测数据
				oxygenData: "加载中...",
				co2Data: "加载中...",
				waterData: "加载中...",
				tempData: "加载中...",
				humiData: "加载中...",
				noiseData: "加载中...",
				
				// 天气数据
				weatherData: null,
				dailyForecasts: [], // 每日天气预报数据
				activeForecastTab: 'today', // 当前激活的预报标签
				isLoadingWeather: false,
				weatherError: null,
				weatherTimer: null,
				weatherAPIKey: "S9aG-l6n0YYU8iaqo", // 你的API密钥
				weatherLocation: "郑州",
			}
		},
		computed: {
			electricRodStatusClass() {
				
				if (this.electricRodStatus.includes('前进')) return 'status-on';
				if (this.electricRodStatus.includes('后退')) return 'status-on';
				if (this.electricRodStatus === '停止') return 'status-off';
				return 'status-off';
			},
			
			// 未来预报数据（从第3天开始）
			futureForecasts() {
				return this.dailyForecasts.slice(2);
			}
		},
		onLoad() {
			this.checkLoginStatus();
			this.refreshRodStatus();
			this.startAutoRefresh();
			
			// 获取本地存储的AccessToken
			this.at = uni.getStorageSync("AccessToken") || "";
			if (this.at) {
				this.getAllData();
			}
			
			// 获取天气信息
			this.getWeather();
			this.getDailyForecast();
			
			// 启动天气自动刷新（每小时刷新一次）
			this.startWeatherAutoRefresh();
		},
		onUnload() {
			this.stopAutoRefresh();
			this.stopContinuousOperation();
			this.stopWeatherAutoRefresh();
		},
		methods: {
			// 启动天气自动刷新
			startWeatherAutoRefresh() {
				this.weatherTimer = setInterval(() => {
					this.getWeather();
					this.getDailyForecast();
				}, 360000); // 每小时刷新一次
			},
			
			// 停止天气自动刷新
			stopWeatherAutoRefresh() {
				if (this.weatherTimer) {
					clearInterval(this.weatherTimer);
					this.weatherTimer = null;
				}
			},
			
			// 切换预报标签
			switchForecastTab(tab) {
				this.activeForecastTab = tab;
			},
			
			// 格式化预报日期
			formatForecastDate(dateString) {
				try {
					const date = new Date(dateString);
					const month = (date.getMonth() + 1).toString().padStart(2, '0');
					const day = date.getDate().toString().padStart(2, '0');
					return `${month}月${day}日`;
				} catch (error) {
					return dateString;
				}
			},
			
			// 格式化未来日期（只显示日）
			formatFutureDate(dateString) {
				try {
					const date = new Date(dateString);
					return date.getDate().toString().padStart(2, '0');
				} catch (error) {
					return dateString;
				}
			},
			
			// 获取星期几
			getWeekday(dateString) {
				try {
					const date = new Date(dateString);
					const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
					const day = date.getDay();
					
					// 如果是今天
					const today = new Date();
					if (date.toDateString() === today.toDateString()) {
						return '今天';
					}
					// 如果是明天
					const tomorrow = new Date(today);
					tomorrow.setDate(tomorrow.getDate() + 1);
					if (date.toDateString() === tomorrow.toDateString()) {
						return '明天';
					}
					
					return `周${weekdays[day]}`;
				} catch (error) {
					return '';
				}
			},
			
			// 获取每日天气预报
			async getDailyForecast() {
				try {
					const response = await new Promise((resolve, reject) => {
						uni.request({
							url: "https://api.seniverse.com/v3/weather/daily.json",
							method: "GET",
							data: {
								key: this.weatherAPIKey,
								location: this.weatherLocation,
								language: "zh-Hans",
								unit: "c",
								start: 0, // 从今天开始
								days: 5   // 获取5天数据（今天+未来4天）
							},
							success: resolve,
							fail: reject
						});
					});
					
					const data = response.data;
					
					if (data.results && data.results.length > 0) {
						this.dailyForecasts = data.results[0].daily || [];
						console.log("天气预报数据获取成功:", this.dailyForecasts);
					} else {
						throw new Error("未找到天气预报信息");
					}
					
				} catch (error) {
					console.error("获取天气预报失败:", error);
				}
			},
			
			// 获取当前天气信息
			async getWeather() {
				if (this.isLoadingWeather) return;
				
				this.isLoadingWeather = true;
				this.weatherError = null;
				
				try {
					const response = await new Promise((resolve, reject) => {
						uni.request({
							url: "https://api.seniverse.com/v3/weather/now.json",
							method: "GET",
							data: {
								key: this.weatherAPIKey,
								location: this.weatherLocation,
								language: "zh-Hans",
								unit: "c",
							},
							success: resolve,
							fail: reject
						});
					});
					
					const data = response.data;
					
					if (data.results && data.results.length > 0) {
						const weatherInfo = data.results[0].now;
						const locationInfo = data.results[0].location;
						const lastUpdate = data.results[0].last_update;
						
						this.weatherData = {
							location: locationInfo.name,
							last_update: this.formatUpdateTime(lastUpdate),
							text: weatherInfo.text,
							temperature: weatherInfo.temperature,
							feels_like: weatherInfo.feels_like,
							humidity: weatherInfo.humidity,
							wind_direction: weatherInfo.wind_direction,
							wind_scale: weatherInfo.wind_scale,
							wind_speed: weatherInfo.wind_speed,
							visibility: weatherInfo.visibility,
							pressure: weatherInfo.pressure
						};
						
						console.log("天气数据获取成功:", this.weatherData);
					} else {
						throw new Error("未找到天气信息");
					}
					
				} catch (error) {
					console.error("获取天气信息失败:", error);
					this.weatherError = error.message || "获取天气信息失败";
					
					uni.showToast({
						title: "获取天气信息失败",
						icon: "none",
						duration: 2000
					});
				} finally {
					this.isLoadingWeather = false;
				}
			},
			
			// 格式化更新时间
			formatUpdateTime(timeString) {
				try {
					const date = new Date(timeString);
					const hours = date.getHours().toString().padStart(2, '0');
					const minutes = date.getMinutes().toString().padStart(2, '0');
					return `${hours}:${minutes}`;
				} catch (error) {
					return timeString;
				}
			},
			
			// 以下是原有的设备控制方法（保持不变）
			// 启动自动刷新
			startAutoRefresh() {
				this.refreshTimer = setInterval(() => {
					if (!this.isRodOperating) {
						this.refreshRodStatus();
					}
				}, 10000);
			},
			
			// 停止自动刷新
			stopAutoRefresh() {
				if (this.refreshTimer) {
					clearInterval(this.refreshTimer);
					this.refreshTimer = null;
				}
			},

			// 停止持续操作
			stopContinuousOperation() {
				this.isOperationInterrupted = true;
				if (this.statusCheckTimer) {
					clearTimeout(this.statusCheckTimer);
					this.statusCheckTimer = null;
				}
				this.isRodOperating = false;
				this.currentOperation = null;
				this.retryCount = 0;
				this.stableCount = 0;
			},

			// 检查登录状态
			checkLoginStatus() {
				const token = uni.getStorageSync('AccessToken');
				if (!token) {
					uni.showToast({
						title: "请先登录",
						icon: "none"
					});
					setTimeout(() => {
						uni.navigateTo({
							url: '/pages/login/login'
						});
					}, 1500);
					return false;
				}
				return true;
			},

			// 获取AccessToken
			getAccessToken() {
				return uni.getStorageSync('AccessToken');
			},

			// 刷新电动推杆状态
			async refreshRodStatus() {
				if (this.isRefreshing) return;
				
				this.isRefreshing = true;
				
				try {
					const [forwardStatus, backwardStatus] = await Promise.all([
						this.queryDeviceStatus('M_qianjin'),
						this.queryDeviceStatus('M_houtui')
					]);
					
					if (forwardStatus === '1' && backwardStatus === '0') {
						this.electricRodStatus = '前进中';
					} else if (backwardStatus === '1' && forwardStatus === '0') {
						this.electricRodStatus = '后退中';
					} else if (forwardStatus === '0' && backwardStatus === '0') {
						this.electricRodStatus = '停止';
					} else {
						this.electricRodStatus = '状态异常';
					}
					
				} catch (error) {
					console.error('状态查询失败:', error);
				} finally {
					this.isRefreshing = false;
				}
			},

			// 查询设备状态
			queryDeviceStatus(apiTag) {
				return new Promise((resolve, reject) => {
					const token = this.getAccessToken();
					if (!token) {
						reject(new Error('未登录'));
						return;
					}

					uni.request({
						url: `http://api.nlecloud.com/devices/${this.deviceId}/datas?apitags=${apiTag}`,
						method: 'GET',
						header: {
							'Content-Type': 'application/json',
							"AccessToken": token
						},
						success: (res) => {
							if (res.data.Status === 0 && 
								res.data.ResultObj && 
								res.data.ResultObj.DataPoints && 
								res.data.ResultObj.DataPoints.length > 0) {
								
								const dataPoints = res.data.ResultObj.DataPoints[0].PointDTO;
								
								if (dataPoints && dataPoints.length > 0) {
									const latestData = dataPoints[dataPoints.length - 1];
									const value = latestData.Value;
									resolve(value);
								} else {
									resolve('0');
								}
							} else {
								resolve('0');
							}
						},
						fail: (err) => {
							reject(err);
						}
					});
				});
			},

			// 电动推杆前进
			async moveForward() {
				// 如果已经在前进中，不重复操作
				if (this.currentOperation === 'forward') {
					return;
				}
				
				// 停止之前的操作
				this.stopContinuousOperation();
				
				this.isRodOperating = true;
				this.currentOperation = 'forward';
				this.isOperationInterrupted = false;
				this.retryCount = 0;
				this.stableCount = 0;
				this.electricRodStatus = '前进中';
				
				uni.showToast({
					title: '开始前进',
					icon: 'none'
				});
				
				try {
					// 1. 先停止后退
					await this.sendCommand('M_houtui', '0');
					await new Promise(resolve => setTimeout(resolve, 300));
					
					// 2. 开始持续检查和发送前进命令
					this.startContinuousOperation('M_qianjin', '1', '前进');
					
				} catch (error) {
					console.error('前进初始化失败:', error);
					this.operationFailed('前进失败');
				}
			},

			// 电动推杆后退
			async moveBackward() {
				// 如果已经在后退中，不重复操作
				if (this.currentOperation === 'backward') {
					return;
				}
				
				// 停止之前的操作
				this.stopContinuousOperation();
				
				this.isRodOperating = true;
				this.currentOperation = 'backward';
				this.isOperationInterrupted = false;
				this.retryCount = 0;
				this.stableCount = 0;
				this.electricRodStatus = '后退中';
				
				uni.showToast({
					title: '开始后退',
					icon: 'none'
				});
				
				try {
					// 1. 先停止前进
					await this.sendCommand('M_qianjin', '0');
					await new Promise(resolve => setTimeout(resolve, 300));
					
					// 2. 开始持续检查和发送后退命令
					this.startContinuousOperation('M_houtui', '1', '后退');
					
				} catch (error) {
					console.error('后退初始化失败:', error);
					this.operationFailed('后退失败');
				}
			},

			// 开始持续操作
			async startContinuousOperation(apiTag, targetValue, operationName) {
				const checkStatus = async () => {
					// 检查是否被中断
					if (this.isOperationInterrupted || !this.isRodOperating) {
						return;
					}
					
					if (this.retryCount >= this.maxRetryCount) {
						this.operationFailed(`${operationName}失败`);
						return;
					}
					
					try {
						// 检查当前状态
						const currentStatus = await this.queryDeviceStatus(apiTag);
						
						if (currentStatus === targetValue) {
							// 状态正确，增加稳定计数
							this.stableCount++;
							
							// 检查是否达到稳定要求
							if (this.stableCount >= this.requiredStableCount) {
								this.retryCount = 0;
								this.stableCount = 0;
								uni.showToast({
									title: `${operationName}成功`,
									icon: 'success'
								});
								// 操作成功，停止持续检查
								this.isRodOperating = false;
								this.currentOperation = null;
								return;
							}
						} else {
							// 状态不正确，重置稳定计数，发送命令
							this.stableCount = 0;
							this.retryCount++;
							
							await this.sendCommand(apiTag, targetValue);
						}
						
					} catch (error) {
						console.error(`${operationName}状态检查失败:`, error);
						this.stableCount = 0;
						this.retryCount++;
					}
					
					// 继续检查（除非被中断）
					if (!this.isOperationInterrupted && this.isRodOperating) {
						this.statusCheckTimer = setTimeout(checkStatus, 500);
					}
				};
				
				// 开始第一次检查
				checkStatus();
			},

			// 操作失败处理
			operationFailed(message) {
				this.electricRodStatus = '操作失败';
				this.stopContinuousOperation();
				uni.showToast({
					title: message,
					icon: 'none'
				});
			},

			// 停止电动推杆
			async stopElectricRod() {
				// 停止持续操作
				this.stopContinuousOperation();
				
				this.electricRodStatus = '停止';
				
				try {
					await Promise.all([
						this.sendCommand('M_qianjin', '0'),
						this.sendCommand('M_houtui', '0')
					]);
					
					uni.showToast({
						title: '已停止',
						icon: 'success'
					});
					
				} catch (error) {
					console.error('停止操作失败:', error);
					this.electricRodStatus = '停止失败';
				}
			},

			// 其他设备控制方法
			switchWarningLight(event) {
				let flag = event.detail.value;
				this.warningLightStatus = flag;
				if (flag) {
					this.turnOnWarningLight();
				} else {
					this.turnOffWarningLight();
				}
			},

			switchFan(event) {
				let flag = event.detail.value;
				this.fanStatus = flag;
				if (flag) {
					this.turnOnFan();
				} else {
					this.turnOffFan();
				}
			},

			switchLamp(event) {
				let flag = event.detail.value;
				this.lampStatus = flag;
				if (flag) {
					this.turnOnLamp();
				} else {
					this.turnOffLamp();
				}
			},

			turnOnWarningLight() {
				this.sendCommand('M_jingshideng', '1', '警示灯开启成功', () => {
					this.warningLightStatus = true;
				});
			},

			turnOffWarningLight() {
				this.sendCommand('M_jingshideng', '0', '警示灯关闭成功', () => {
					this.warningLightStatus = false;
				});
			},

			turnOnFan() {
				this.sendCommand('M_paifengshan', '1', '排风扇开启成功', () => {
					this.fanStatus = true;
				});
			},

			turnOffFan() {
				this.sendCommand('M_paifengshan', '0', '排风扇关闭成功', () => {
					this.fanStatus = false;
				});
			},

			turnOnLamp() {
				this.sendCommand('M_dengpao', '1', '灯泡开启成功', () => {
					this.lampStatus = true;
				});
			},

			turnOffLamp() {
				this.sendCommand('M_dengpao', '0', '灯泡关闭成功', () => {
					this.lampStatus = false;
				});
			},

			// 统一的请求方法
			sendCommand(apiTag, value, successMsg = '', successCallback = null) {
				const token = this.getAccessToken();
				if (!token) {
					uni.showToast({
						title: "请先登录",
						icon: "none"
					});
					return Promise.reject(new Error('未登录'));
				}

				return new Promise((resolve, reject) => {
					uni.request({
						url: `http://api.nlecloud.com/Cmds?deviceId=${this.deviceId}&apiTag=${apiTag}`,
						method: 'POST',
						header: {
							'Content-Type': 'application/json',
							"AccessToken": token
						},
						data: value,
						success: (res) => {
							if (res.data.Status === 0) {
								if (successMsg) {
									uni.showToast({
										title: successMsg,
										icon: "success"
									});
								}
								if (successCallback) {
									successCallback();
								}
								resolve(res);
							} else {
								const errorMsg = `操作失败: ${res.data.Msg || '未知错误'}`;
								uni.showToast({
									title: errorMsg,
									icon: "none"
								});
								reject(new Error(errorMsg));
							}
						},
						fail: (err) => {
							uni.showToast({
								title: "网络错误",
								icon: "none"
							});
							reject(err);
						}
					});
				});
			},

			// 获取所有环境数据
			getAllData() {
				this.getOxygen();
				this.getCo2();
				this.getWater();
				this.getTemp();
				this.getHumi();
				this.getNoise();
			},
			
			// 获取氧含量
			getOxygen() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_eryanghuatan",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("氧含量数据：", res.data);
						if (res.data.Status === 0) {
							this.oxygenData =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.oxygenData = "获取失败";
							uni.showToast({
								title: "获取氧含量失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.oxygenData = "获取失败";
					},
				});
			},
			
			// 获取二氧化碳
			getCo2() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_eryanghuatan2",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("二氧化碳数据：", res.data);
						if (res.data.Status === 0) {
							this.co2Data =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.co2Data = "获取失败";
							uni.showToast({
								title: "获取二氧化碳失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.co2Data = "获取失败";
					},
				});
			},
			
			// 获取水浸传感器
			getWater() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_sh",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("水浸传感器数据：", res.data);
						if (res.data.Status === 0) {
							// 获取原始数值
							const value = res.data.ResultObj.DataPoints[0].PointDTO[0].Value;
							console.log("水浸原始值：", value);
							
							// 严格判断：1为警告，0为正常，其他值显示原始数据
							if (value === "1" || value === 1) {
								this.waterData = "警告";
								// 显示警告提示
								uni.showToast({
									title: "水浸警告！",
									icon: "none",
									image: "/static/warn.png"
								});
							} else if (value === "0" || value === 0) {
								this.waterData = "正常";
							} else {
								this.waterData = value || "未知状态";
							}
						} else {
							this.waterData = "获取失败";
							uni.showToast({
								title: "获取水浸状态失败",
								icon: "none",
							});
						}
					},
					fail: (err) => {
						console.error("水浸接口请求失败：", err);
						this.waterData = "获取失败";
					},
				});
			},
			
			// 获取温度
			getTemp() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_shidu",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("温度数据：", res.data);
						if (res.data.Status === 0) {
							this.tempData =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.tempData = "获取失败";
							uni.showToast({
								title: "获取温度失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.tempData = "获取失败";
					},
				});
			},
			
			// 获取湿度
			getHumi() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_shidu",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("湿度数据：", res.data);
						if (res.data.Status === 0) {
							this.humiData =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.humiData = "获取失败";
							uni.showToast({
								title: "获取湿度失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.humiData = "获取失败";
					},
				});
			},
			
			// 获取噪音
			getNoise() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_zaoyin",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("噪音数据：", res.data);
						if (res.data.Status === 0) {
							this.noiseData =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.noiseData = "获取失败";
							uni.showToast({
								title: "获取噪音失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.noiseData = "获取失败";
					},
				});
			},
		}
	}
</script>

<style>
	/* 原有的样式保持不变，以下是新增的天气预报样式 */
	.container {
		padding: 0;
		background-color: #f0f2f5;
		min-height: 100vh;
	}

	/* 顶部标题栏 */
	.header-bar {
		background: linear-gradient(135deg, #007aff 0%, #5ac8fa 100%);
		padding: 40rpx 30rpx 20rpx;
		text-align: center;
		border-bottom-left-radius: 30rpx;
		border-bottom-right-radius: 30rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
	}

	.header-title {
		font-size: 38rpx;
		font-weight: bold;
		color: white;
		text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
	}

	/* 天气区域样式 */
	.weather-section {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		border-radius: 20rpx;
		padding: 30rpx;
		margin: 20rpx;
		box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.2);
	}

	.weather-section .section-title {
		color: white;
		border-bottom: 1rpx solid rgba(255, 255, 255, 0.2);
		margin-bottom: 20rpx;
	}

	.refresh-weather-btn {
		background: rgba(255, 255, 255, 0.2);
		color: white;
		border: none;
		padding: 8rpx 20rpx;
		border-radius: 20rpx;
		font-size: 24rpx;
	}

	.weather-content {
		display: flex;
		flex-direction: column;
	}

	.weather-main {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 25rpx;
	}

	.city-name {
		font-size: 32rpx;
		font-weight: bold;
		margin-bottom: 10rpx;
	}

	.weather-temp {
		font-size: 64rpx;
		font-weight: bold;
		margin: 10rpx 0;
	}

	.weather-condition {
		font-size: 28rpx;
		color: rgba(255, 255, 255, 0.9);
	}

	.weather-details {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 15rpx;
		margin-bottom: 20rpx;
	}

	.detail-item {
		display: flex;
		justify-content: space-between;
		padding: 15rpx;
		background: rgba(255, 255, 255, 0.1);
		border-radius: 10rpx;
	}

	.detail-label {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.8);
	}

	.detail-value {
		font-size: 26rpx;
		font-weight: 600;
	}
	
	/* 天气预报标签页 */
	.forecast-tabs {
		display: flex;
		justify-content: space-around;
		margin-bottom: 20rpx;
		border-bottom: 1rpx solid rgba(255, 255, 255, 0.2);
	}
	
	.tab-item {
		padding: 15rpx 20rpx;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.7);
		border-bottom: 3rpx solid transparent;
		transition: all 0.3s ease;
	}
	
	.tab-item.active {
		color: white;
		border-bottom-color: white;
		font-weight: bold;
	}
	
	/* 天气预报内容 */
	.forecast-content {
		background: rgba(255, 255, 255, 0.1);
		border-radius: 15rpx;
		padding: 20rpx;
		margin-bottom: 20rpx;
	}
	
	.forecast-day-header {
		display: flex;
		justify-content: space-between;
		margin-bottom: 15rpx;
		padding-bottom: 10rpx;
		border-bottom: 1rpx solid rgba(255, 255, 255, 0.2);
	}
	
	.forecast-date {
		font-size: 28rpx;
		font-weight: bold;
	}
	
	.forecast-day-night {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.8);
	}
	
	.forecast-day-details {
		display: flex;
		flex-direction: column;
		gap: 15rpx;
	}
	
	.forecast-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	
	.forecast-text {
		font-size: 26rpx;
	}
	
	.forecast-temp {
		font-size: 28rpx;
		font-weight: bold;
	}
	
	.forecast-stats {
		display: flex;
		flex-wrap: wrap;
		gap: 15rpx;
		margin-top: 10rpx;
	}
	
	.forecast-stat {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.8);
	}
	
	/* 未来预报样式 */
	.forecast-future-list {
		display: flex;
		flex-direction: column;
		gap: 15rpx;
	}
	
	.forecast-future-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 15rpx;
		background: rgba(255, 255, 255, 0.05);
		border-radius: 10rpx;
	}
	
	.future-date {
		font-size: 28rpx;
		font-weight: bold;
		width: 60rpx;
	}
	
	.future-day {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.8);
		width: 80rpx;
	}
	
	.future-weather {
		flex: 1;
		font-size: 26rpx;
		text-align: center;
	}
	
	.future-temp {
		font-size: 26rpx;
		font-weight: bold;
		width: 120rpx;
		text-align: right;
	}
	
	.weather-update {
		text-align: center;
		padding-top: 15rpx;
		border-top: 1rpx solid rgba(255, 255, 255, 0.2);
	}

	.update-time {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.7);
	}

	/* 以下是原有的其他样式（保持不变） */
	.section-title {
		display: flex;
		align-items: center;
		font-size: 32rpx;
		font-weight: bold;
		color: #2d3748;
		margin-bottom: 30rpx;
		padding-bottom: 15rpx;
		border-bottom: 2rpx solid #e8f4f8;
	}

	.title-icon {
		font-size: 36rpx;
		margin-right: 15rpx;
	}

	.title-text {
		flex: 1;
	}

	.control-section, .data-section {
		background: white;
		border-radius: 20rpx;
		padding: 30rpx;
		margin: 20rpx;
	}

	.card-shadow {
		box-shadow: 0 8rpx 24rpx rgba(149, 157, 165, 0.1);
		transition: all 0.3s ease;
	}

	.card-shadow:active {
		transform: translateY(2rpx);
		box-shadow: 0 4rpx 12rpx rgba(149, 157, 165, 0.1);
	}

	.control-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 25rpx 0;
		border-bottom: 1rpx solid #f5f5f5;
	}

	.control-item:last-child {
		border-bottom: none;
	}

	.electric-rod {
		flex-direction: column;
		align-items: flex-start;
	}

	.device-header {
		display: flex;
		flex-direction: column;
		width: 100%;
		margin-bottom: 20rpx;
	}

	.device-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #2d3748;
		margin-bottom: 8rpx;
	}

	.status-text {
		font-size: 24rpx;
	}

	.status-on {
		color: #48bb78;
		font-weight: 500;
	}

	.status-off {
		color: #718096;
	}

	/* 横向排列的按钮布局 */
	.rod-buttons-horizontal {
		display: flex;
		justify-content: space-between;
		gap: 15rpx;
		width: 100%;
	}

	.rod-btn {
		flex: 1;
		padding: 25rpx 15rpx;
		border-radius: 15rpx;
		font-size: 28rpx;
		font-weight: bold;
		border: none;
		color: white;
		transition: all 0.2s ease;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.btn-icon {
		margin-right: 8rpx;
		font-size: 24rpx;
	}

	.rod-btn:active {
		transform: scale(0.98);
	}

	.rod-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.forward {
		background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
	}

	.stop {
		background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%);
	}

	.backward {
		background: linear-gradient(135deg, #e53e3e 0%, #c53030 100%);
	}

	/* 环境数据样式 */
	.data-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 20rpx;
	}

	.data-item {
		display: flex;
		flex-direction: column;
		padding: 25rpx;
		background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
		border-radius: 15rpx;
		position: relative;
		overflow: hidden;
		transition: all 0.2s ease;
	}

	.data-item:before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 6rpx;
		height: 100%;
		background: #007aff;
	}

	.data-item:active {
		transform: translateY(2rpx);
	}

	.data-item.warn {
		background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
	}

	.data-item.warn:before {
		background: #e53e3e;
	}

	.item-label {
		font-size: 26rpx;
		color: #718096;
		margin-bottom: 10rpx;
	}

	.item-value {
		font-size: 36rpx;
		color: #2d3748;
		font-weight: 600;
	}

	.item-unit {
		font-size: 24rpx;
		color: #718096;
		margin-top: 5rpx;
	}

	/* 警告状态样式 */
	.warn .item-value {
		color: #e53e3e;
	}

	.refresh-btn {
		margin-top: 30rpx;
		background: linear-gradient(135deg, #007aff 0%, #5ac8fa 100%);
		color: #fff;
		border-radius: 15rpx;
		height: 88rpx;
		line-height: 88rpx;
		font-size: 30rpx;
		width: 100%;
		border: none;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4rpx 12rpx rgba(0, 122, 255, 0.2);
		transition: all 0.2s ease;
	}

	.refresh-icon {
		margin-right: 10rpx;
		font-size: 26rpx;
	}

	.refresh-btn:active {
		transform: scale(0.98);
		box-shadow: 0 2rpx 8rpx rgba(0, 122, 255, 0.2);
	}
</style>