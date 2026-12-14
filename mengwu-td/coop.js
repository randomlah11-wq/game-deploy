// 4位房间码双人手机联机（WebRTC PeerJS，Android & iPhone 免装 App 直连）
const PEER_PREFIX = 'mengwu-td-3d-';
export class CoopManager {
  constructor(onMessage, onStatus) {
    this.onMessage = onMessage; this.onStatus = onStatus;
    this.peer = null; this.conn = null; this.roomCode = null; this.isHost = false; this.connected = false;
  }
  async ensurePeerJS() {
    if (window.Peer) return true;
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
      s.onload = () => resolve(true); s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }
  async hostRoom() {
    this.onStatus('正在创建房间...');
    if (!(await this.ensurePeerJS()) || !window.Peer) { this.onStatus('离线环境，已自动启用单人+AI闺蜜模式'); return null; }
    this.close();
    const code = String(1000 + Math.floor(Math.random() * 9000));
    this.roomCode = code; this.isHost = true;
    return new Promise((resolve) => {
      try {
        this.peer = new window.Peer(PEER_PREFIX + code);
        this.peer.on('open', () => { this.onStatus(`房间已创建！房间码：${code}（发给好友加入）`); resolve(code); });
        this.peer.on('connection', (conn) => { this.conn = conn; this.bindConn(conn); });
        this.peer.on('error', () => { this.onStatus('联机暂不可用，可直接单人游玩'); resolve(null); });
      } catch { resolve(null); }
    });
  }
  async joinRoom(code) {
    const clean = String(code || '').replace(/\D/g, '').slice(0, 4);
    if (clean.length !== 4) { this.onStatus('请输入 4 位数字房间码'); return false; }
    this.onStatus(`正在连接房间 ${clean}...`);
    if (!(await this.ensurePeerJS()) || !window.Peer) { this.onStatus('当前无网络，可直接单人游玩'); return false; }
    this.close();
    this.roomCode = clean; this.isHost = false;
    return new Promise((resolve) => {
      try {
        this.peer = new window.Peer();
        this.peer.on('open', () => {
          const conn = this.peer.connect(PEER_PREFIX + clean, { reliable: true });
          this.conn = conn; this.bindConn(conn);
          conn.on('open', () => resolve(true));
          conn.on('error', () => { this.onStatus('未找到该房间码'); resolve(false); });
        });
        this.peer.on('error', () => { this.onStatus('连接房间失败'); resolve(false); });
      } catch { resolve(false); }
    });
  }
  bindConn(conn) {
    conn.on('open', () => { this.connected = true; this.onStatus(`✅ 已连接好友！房间码 ${this.roomCode}`); });
    conn.on('data', (msg) => { if (msg && typeof msg === 'object') this.onMessage(msg); });
    conn.on('close', () => { this.connected = false; this.onStatus('好友已断开（AI 自动接管）'); });
  }
  send(msg) { if (this.conn && this.connected) try { this.conn.send(msg); } catch {} }
  close() {
    this.connected = false;
    if (this.conn) { try { this.conn.close(); } catch {} this.conn = null; }
    if (this.peer) { try { this.peer.destroy(); } catch {} this.peer = null; }
  }
}
