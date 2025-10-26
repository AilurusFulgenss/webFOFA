// webpack.config.js
const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
  mode: 'production', // หรือ 'development' ถ้าต้องการ debug
  // กำหนด Entry Points สำหรับแต่ละหน้า
    entry: {
    index: './src/js/index.js',
    projects: './src/js/projects.js',
    'activity-video': './src/js/activity-video.js',
    'activity-detail': './src/js/activity-detail.js',
    budget: './src/js/budget.js',
},
  // กำหนด Output
    output: {
    filename: '[name].bundle.js', // Output ไฟล์ชื่อ index.bundle.js, projects.bundle.js ฯลฯ
    path: path.resolve(__dirname, 'dist'),
    clean: true, // ล้างโฟลเดอร์ dist ก่อน build ใหม่ทุกครั้ง
},
    module: {
    rules: [
        {
                    test: /\.js$/,
                    exclude: /node_modules/,
                    use: {
                    loader: 'babel-loader',
                    options: {
                    presets: ['@babel/preset-env'],
                },
            },
        },
    ],
},
    plugins: [
    // คัดลอกไฟล์ HTML และ CSS ไปยังโฟลเดอร์ dist/
    new CopyPlugin({
        patterns: [
        // คัดลอก HTML และเปลี่ยนชื่อไฟล์จาก .html เป็นชื่อหลัก
        { from: 'src/html/*.html', to: '[name][ext]' },
        // คัดลอก CSS
        { from: 'src/css/*.css', to: 'css/[name][ext]' },
        // คัดลอกไฟล์ที่เหลือที่จำเป็น (เช่น placeholder.jpg, font-awesome, หรือรูปภาพ)
        // { from: 'src/assets', to: 'assets' }, 
        ],
    }),
],
  // ป้องกัน Webpack จัดการ `window` globals
  // resolve: { fallback: { path: false } }, 
};