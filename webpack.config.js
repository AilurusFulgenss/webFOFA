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
    path: path.resolve(__dirname, 'dist/service'),
    clean: false, // ไม่ล้าง dist/ เพื่อรักษา dist/index.html และ dist/gallery/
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
    // คัดลอกไฟล์ HTML และ CSS ไปยังโฟลเดอร์ dist/service/
    new CopyPlugin({
        patterns: [
        // คัดลอก index.html ไปที่ dist/ (root landing page)
        { from: 'src/html/index.html', to: path.resolve(__dirname, 'dist/index.html') },
        // คัดลอก HTML อื่นๆ ไปที่ dist/service/
        { from: 'src/html/*.html', to: '[name][ext]', globOptions: { ignore: ['**/index.html'] } },
        // คัดลอก CSS ไปที่ dist/service/css/
        { from: 'src/css/*.css', to: 'css/[name][ext]' },
        // คัดลอก JS ไปที่ dist/service/js/
        { from: 'src/js/*.js', to: 'js/[name][ext]' },
        // คัดลอก assets ไปที่ dist/service/assets/
        { from: 'src/assets', to: 'assets' },
        // คัดลอก Gallery pages ไปที่ dist/gallery/
        { from: 'src/gallery', to: path.resolve(__dirname, 'dist/gallery') },
        ],
    }),
],
  // ป้องกัน Webpack จัดการ `window` globals
  // resolve: { fallback: { path: false } }, 
};