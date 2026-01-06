<script>
export default {
  data() {
    return {
      at: '',
      loading: false,
      deviceId: '1380918', // 更新设备ID
      statusMessage: '',
      // 传感器数据
      sensorData: {
          temp: 0,
          hum: 0,
          co2: 0,
          butane: 0,
          water: 0
      },
      // 开关状态
      switchStatus: {
          light: false,
          fan: false,
          alarm: false
      },
      // 定时器
      timer: null
    }
  },
  onLoad() {
    this.initAccessToken();
    if(this.at) {
        this.getSensorData();
        this.startTimer();
    }
  },
  onShow() {
    // 确保从其他页面返回时，如果token已初始化，就启动定时器
    if(this.at) {
      this.startTimer();
    }
  },
  onHide() {
      this.clearTimer();
  },
  onUnload() {
      this.clearTimer();
  },
  methods: {
    // 初始化AccessToken (保持不变)
    initAccessToken() {
      const token = uni.getStorageSync('AccessToken');
      if (token) {
        this.at = token;
      } else {
        this.showTokenError();
      }
    },

    // Token错误处理 (保持不变)
    showTokenError() {
      uni.showModal({
        title: '登录已过期',
        content: '请重新登录',
        showCancel: false,
        success: (res) => {
          if (res.confirm) {
            this.logout();
          }
        }
      });
    },

    startTimer() {
        this.clearTimer();
        // 5秒刷新一次传感器数据
        this.timer = setInterval(() => {
            this.getSensorData();
        }, 5000); 
    },

    clearTimer() {
        if(this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    },

    // 获取传感器数据 (已修改：移除tags变量，直接硬编码API Tag列表)
    getSensorData() {
        if (!this.at) return;
        
        // **修改点：直接在URL中写入所有API Tag**
        const apiUrl = `http://api.nlecloud.com/devices/${this.deviceId}/datas?apitags=M_wendu,M_shidu,M_sh,M_eryanghuatan2,dingwan,M_dengpao,M_paifengshan,M_jingshideng`;
        
        uni.request({
            url: apiUrl,
            method: 'GET',
            header: { 'AccessToken': this.at },
            success: (res) => {
                // 如果API返回Status 1（数据不存在），记录错误但不崩溃
                if (res.data.Status === 1) {
                    console.error('获取传感器数据失败，请检查API Tag名称:', res.data.Msg);
                    this.statusMessage = '数据获取失败，请检查Tag配置！';
                    return;
                }

                if (res.data.Status === 0 && res.data.ResultObj) {
                    const data = res.data.ResultObj;
                    
                    // 映射传感器数据
                    this.sensorData.temp = this.findValue(data, 'M_wendu');
                    this.sensorData.hum = this.findValue(data, 'M_shidu');
                    this.sensorData.water = this.findValue(data, 'M_sh');
                    this.sensorData.co2 = this.findValue(data, 'M_eryanghuatan2');
                    this.sensorData.butane = this.findValue(data, 'dingwan');

                    // 同步开关状态
                    this.switchStatus.light = Boolean(Number(this.findValue(data, 'M_dengpao')));
                    this.switchStatus.fan = Boolean(Number(this.findValue(data, 'M_paifengshan')));
                    this.switchStatus.alarm = Boolean(Number(this.findValue(data, 'M_jingshideng')));
                    
                    this.statusMessage = ''; // 成功后清除状态提示
                }
            },
            fail: (err) => {
                console.error('网络请求失败:', err);
                this.statusMessage = '网络请求失败，请检查连接！';
            }
        });
    },

    // 查找指定Tag的值 (保持不变)
    findValue(dataArray, tag) {
        const item = dataArray.find(i => i.ApiTag === tag);
        return item ? item.Value : 0;
    },

    // 发送控制指令 (POST请求 - 保持不变，但deviceId已更新)
    sendCommand(apiTag, value, description) {
      return new Promise((resolve, reject) => {
        uni.request({
          // URL格式: http://api.nlecloud.com/Cmds?deviceId=1380918&apiTag=M_qianjin
          url: `http://api.nlecloud.com/Cmds?deviceId=${this.deviceId}&apiTag=${apiTag}`,
          method: 'POST',
          header: {
            'Content-Type': 'application/json',
            "AccessToken": this.at
          },
          data: value.toString(), 
          success: (res) => {
            if (res.data.Status === 0) {
              resolve(res);
            } else {
              reject(new Error(res.data.Msg || `API返回状态异常`));
            }
          },
          fail: (error) => {
            reject(new Error('网络请求失败'));
          }
        });
      });
    },

    // 控制电动推杆逻辑 (保持不变)
    async controlActuator(action) {
        if (!this.at) return;
        this.loading = true;
        this.statusMessage = '正在发送指令...';

        try {
            if (action === 'stop') {
                await this.sendCommand('M_qianjin', 0, '停止前进');
                await this.sendCommand('M_houtui', 0, '停止后退');
                this.statusMessage = '推杆已停止';
            } else if (action === 'forward') {
                await this.sendCommand('M_houtui', 0, '确保后退停止');
                await this.delay(200);
                await this.sendCommand('M_qianjin', 1, '启动前进');
                this.statusMessage = '推杆正在前进';
            } else if (action === 'backward') {
                await this.sendCommand('M_qianjin', 0, '确保前进停止');
                await this.delay(200);
                await this.sendCommand('M_houtui', 1, '启动后退');
                this.statusMessage = '推杆正在后退';
            }
            
            uni.showToast({ title: "操作成功", icon: "success" });

        } catch (error) {
            console.error(error);
            this.statusMessage = `操作失败: ${error.message}`;
            uni.showToast({ title: "失败", icon: "none" });
        } finally {
            this.loading = false;
        }
    },

    // 开关控制 (保持不变)
    async toggleSwitch(tag, value, key) {
        const sendVal = value ? 1 : 0;
        const descName = key === 'light' ? '照明' : (key === 'fan' ? '风扇' : '警示灯');
        
        try {
            await this.sendCommand(tag, sendVal, descName);
            this.switchStatus[key] = value; 
            uni.showToast({ title: `${descName}${value?'开启':'关闭'}`, icon: 'none' });
        } catch(e) {
            this.switchStatus[key] = !value;
            uni.showToast({ title: "控制失败", icon: "none" });
        }
    },

    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    },

    // 退出登录 (保持不变)
    logout() {
      uni.showModal({
        title: '确认退出',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            uni.removeStorageSync('AccessToken');
            uni.redirectTo({ url: '/pages/login/login' });
          }
        }
      });
    }
  }
}
</script>