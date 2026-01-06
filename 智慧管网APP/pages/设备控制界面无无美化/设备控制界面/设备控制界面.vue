<script>
export default {
  data() {
    return {
      deviceId: "1369327",
      // 设备状态
      warningLightStatus: false,
      exhaustFanStatus: false,
      lightStatus: false,
      // 电动推杆状态
      loading: false,
      statusMessage: '',
      currentDirection: '', // 'forward' 或 'backward' 或 ''
      lastOperation: '',
      commandHistory: [],
      lastUpdateTime: '--:--:--'
    }
  },
  computed: {
    // 从本地存储获取AccessToken
    accessToken() {
      return uni.getStorageSync('AccessToken');
    }
  },
  onLoad() {
    // 页面加载时检查登录状态
    this.checkLoginStatus();
    // 获取设备状态
    this.getDeviceStatus();
    this.updateTime();
  },
  onShow() {
    // 页面显示时刷新设备状态
    this.getDeviceStatus();
  },
  onPullDownRefresh() {
    // 下拉刷新
    this.refreshAllStatus();
  },
  methods: {
    // 更新时间
    updateTime() {
      const now = new Date();
      this.lastUpdateTime = now.toLocaleTimeString();
    },

    // 检查登录状态
    checkLoginStatus() {
      if (!this.accessToken) {
        uni.showToast({
          title: '请先登录',
          icon: 'none'
        });
        setTimeout(() => {
          uni.redirectTo({
            url: '/pages/login/login'
          });
        }, 1500);
        return false;
      }
      return true;
    },

    // 开启警示灯
    turnOnWarningLight() {
      if (!this.checkLoginStatus()) return;
      this.sendCommand('M_jingshideng', '1', '开启警示灯', 'warningLightStatus', true);
    },

    // 关闭警示灯
    turnOffWarningLight() {
      if (!this.checkLoginStatus()) return;
      this.sendCommand('M_jingshideng', '0', '关闭警示灯', 'warningLightStatus', false);
    },

    // 开启排风扇
    turnOnExhaustFan() {
      if (!this.checkLoginStatus()) return;
      this.sendCommand('M_paifengshan', '1', '开启排风扇', 'exhaustFanStatus', true);
    },

    // 关闭排风扇
    turnOffExhaustFan() {
      if (!this.checkLoginStatus()) return;
      this.sendCommand('M_paifengshan', '0', '关闭排风扇', 'exhaustFanStatus', false);
    },

    // 开启照明灯
    turnOnLight() {
      if (!this.checkLoginStatus()) return;
      this.sendCommand('M_dengpao', '1', '开启照明灯', 'lightStatus', true);
    },

    // 关闭照明灯
    turnOffLight() {
      if (!this.checkLoginStatus()) return;
      this.sendCommand('M_dengpao', '0', '关闭照明灯', 'lightStatus', false);
    },

    // 发送控制命令的通用方法（修复版）
    sendCommand(apiTag, value, description, statusKey, statusValue) {
      uni.request({
        url: `http://api.nlecloud.com/Cmds?deviceId=${this.deviceId}&apiTag=${apiTag}`,
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          "AccessToken": this.accessToken
        },
        data: JSON.stringify(value), // 修复：确保数据是字符串格式
        success: (res) => {
          console.log('命令响应:', res)
          if (res.data.Status === 0) {
            // 更新设备状态
            this[statusKey] = statusValue;
            this.updateTime();
            
            // 记录操作历史
            this.commandHistory.unshift({
              time: new Date().toLocaleTimeString(),
              apiTag: apiTag,
              description: description,
              value: value
            });
            
            // 保持历史记录不超过10条
            if (this.commandHistory.length > 10) {
              this.commandHistory.pop();
            }
            
            uni.showToast({
              title: description + '成功',
              icon: "success"
            })
          } else {
            uni.showToast({
              title: description + '失败: ' + (res.data.Msg || '未知错误'),
              icon: "none"
            })
          }
        },
        fail: (err) => {
          console.error('请求失败:', err)
          uni.showToast({
            title: '网络请求失败',
            icon: "none"
          })
        }
      })
    },

    // 获取设备状态（修复版）
    getDeviceStatus() {
      if (!this.checkLoginStatus()) return;
      
      uni.request({
        url: `http://api.nlecloud.com/devices/${this.deviceId}/datas`,
        method: 'GET',
        header: {
          'Content-Type': 'application/json',
          "AccessToken": this.accessToken
        },
        success: (res) => {
          console.log('设备状态响应:', res)
          if (res.data.Status === 0) {
            // 根据实际API返回的数据结构来更新状态
            this.parseDeviceStatus(res.data.ResultObj);
            this.updateTime();
          } else {
            console.error('获取设备状态失败:', res.data.Msg);
          }
        },
        fail: (err) => {
          console.error('获取设备状态网络错误:', err)
          uni.showToast({
            title: '获取状态失败',
            icon: "none"
          })
        }
      })
    },

    // 解析设备状态数据（修复版）
    parseDeviceStatus(resultObj) {
      if (resultObj && resultObj.DataPoints) {
        const dataPoints = resultObj.DataPoints;
        
        dataPoints.forEach(item => {
          const pointDTO = item.PointDTO;
          if (!pointDTO) return;
          
          switch(pointDTO.ApiTag) {
            case 'M_jingshideng':
              this.warningLightStatus = pointDTO.Value === '1';
              break;
            case 'M_paifengshan':
              this.exhaustFanStatus = pointDTO.Value === '1';
              break;
            case 'M_dengpao':
              this.lightStatus = pointDTO.Value === '1';
              break;
            case 'M_qianjin':
              if (pointDTO.Value === '1') this.currentDirection = 'forward';
              break;
            case 'M_houtui':
              if (pointDTO.Value === '1') this.currentDirection = 'backward';
              break;
          }
        });
        
        // 检查推杆状态
        const forwardItem = dataPoints.find(item => 
          item.PointDTO && item.PointDTO.ApiTag === 'M_qianjin'
        );
        const backwardItem = dataPoints.find(item => 
          item.PointDTO && item.PointDTO.ApiTag === 'M_houtui'
        );
        
        // 如果前进和后退都为0或不存在，则状态为停止
        if ((!forwardItem || forwardItem.PointDTO.Value === '0') && 
            (!backwardItem || backwardItem.PointDTO.Value === '0')) {
          this.currentDirection = '';
        }
      }
    },

    // 电动推杆前进（优化版）
    async moveForward() {
      if (!this.checkLoginStatus()) return;
      if (this.loading) return;
      
      this.loading = true;
      this.statusMessage = '正在执行前进操作...';
      this.lastOperation = `前进 - ${new Date().toLocaleTimeString()}`;
      
      try {
        // 如果正在后退，先停止
        if (this.currentDirection === 'backward') {
          this.statusMessage = '正在停止后退...';
          await this.sendActuatorCommand('M_houtui', '0', '停止后退');
          await this.delay(500); // 增加延时确保设备响应
        }
        
        // 开始前进
        this.statusMessage = '正在启动前进...';
        await this.sendActuatorCommand('M_qianjin', '1', '前进');
        
        this.currentDirection = 'forward';
        this.statusMessage = '前进指令执行成功';
        this.updateTime();
        
        uni.showToast({
          title: "电动推杆前进",
          icon: "success",
          duration: 2000
        });
        
      } catch (error) {
        console.error('前进控制失败:', error);
        this.statusMessage = `控制失败: ${error.message}`;
        uni.showToast({
          title: "前进控制失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },

    // 电动推杆后退（优化版）
    async moveBackward() {
      if (!this.checkLoginStatus()) return;
      if (this.loading) return;
      
      this.loading = true;
      this.statusMessage = '正在执行后退操作...';
      this.lastOperation = `后退 - ${new Date().toLocaleTimeString()}`;
      
      try {
        // 如果正在前进，先停止
        if (this.currentDirection === 'forward') {
          this.statusMessage = '正在停止前进...';
          await this.sendActuatorCommand('M_qianjin', '0', '停止前进');
          await this.delay(500); // 增加延时确保设备响应
        }
        
        // 开始后退
        this.statusMessage = '正在启动后退...';
        await this.sendActuatorCommand('M_houtui', '1', '后退');
        
        this.currentDirection = 'backward';
        this.statusMessage = '后退指令执行成功';
        this.updateTime();
        
        uni.showToast({
          title: "电动推杆后退",
          icon: "success",
          duration: 2000
        });
        
      } catch (error) {
        console.error('后退控制失败:', error);
        this.statusMessage = `控制失败: ${error.message}`;
        uni.showToast({
          title: "后退控制失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },

    // 停止所有运动（优化版）
    async stopAll() {
      if (!this.checkLoginStatus()) return;
      if (this.loading) return;
      
      this.loading = true;
      this.statusMessage = '正在停止所有运动...';
      this.lastOperation = `停止 - ${new Date().toLocaleTimeString()}`;
      
      try {
        // 同时停止前进和后退
        const stopPromises = [
          this.sendActuatorCommand('M_qianjin', '0', '停止前进'),
          this.sendActuatorCommand('M_houtui', '0', '停止后退')
        ];
        
        await Promise.all(stopPromises);
        
        this.currentDirection = '';
        this.statusMessage = '已停止所有运动';
        this.updateTime();
        
        uni.showToast({
          title: "已停止",
          icon: "success",
          duration: 2000
        });
        
      } catch (error) {
        console.error('停止控制失败:', error);
        this.statusMessage = `停止失败: ${error.message}`;
        uni.showToast({
          title: "停止失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },

    // 发送电动推杆API请求的通用方法（修复版）
    sendActuatorCommand(apiTag, value, description) {
      return new Promise((resolve, reject) => {
        uni.request({
          url: `http://api.nlecloud.com/Cmds?deviceId=${this.deviceId}&apiTag=${apiTag}`,
          method: 'POST',
          header: {
            'Content-Type': 'application/json',
            "AccessToken": this.accessToken
          },
          data: JSON.stringify(value), // 修复：确保数据是字符串格式
          success: (res) => {
            console.log(`${description}响应:`, res);
            
            if (res.data.Status === 0) {
              // 记录命令历史
              this.commandHistory.unshift({
                time: new Date().toLocaleTimeString(),
                apiTag: apiTag,
                value: value,
                description: description
              });
              
              // 保持历史记录不超过10条
              if (this.commandHistory.length > 10) {
                this.commandHistory.pop();
              }
              
              resolve(res);
            } else {
              reject(new Error(res.data.Msg || `API返回状态异常: ${res.data.Status}`));
            }
          },
          fail: (error) => {
            console.error(`${description}失败:`, error);
            reject(new Error('网络请求失败'));
          }
        });
      });
    },

    // 延时函数
    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    },

    // 获取电动推杆状态文本
    getActuatorStatusText() {
      switch (this.currentDirection) {
        case 'forward':
          return '前进中';
        case 'backward':
          return '后退中';
        default:
          return '停止';
      }
    },

    // 刷新所有设备状态
    refreshAllStatus() {
      this.getDeviceStatus();
      uni.showToast({
        title: '状态已刷新',
        icon: 'success'
      });
      
      // 停止下拉刷新
      uni.stopPullDownRefresh();
    },

    // 退出登录
    logout() {
      uni.showModal({
        title: '确认退出',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            // 清除本地存储的token
            uni.removeStorageSync('AccessToken');
            uni.showToast({
              title: '已退出登录',
              icon: 'success'
            });
            setTimeout(() => {
              uni.redirectTo({
                url: '/pages/login/login'
              });
            }, 1500);
          }
        }
      });
    }
  }
}
</script>