const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 GameSpace File Manager - 环境搭建脚本\n');

// 检查 Node.js 版本
function checkNodeVersion() {
  console.log('📋 检查 Node.js 版本...');
  try {
    const nodeVersion = execSync('node --version', { encoding: 'utf-8' }).trim();
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
    
    if (majorVersion < 16) {
      console.error('❌ Node.js 版本过低，需要 >= 16.0.0');
      console.error(`   当前版本: ${nodeVersion}`);
      process.exit(1);
    }
    
    console.log(`✅ Node.js 版本: ${nodeVersion}`);
  } catch (error) {
    console.error('❌ 未找到 Node.js，请先安装 Node.js >= 16.0.0');
    process.exit(1);
  }
}

// 检查 npm 版本
function checkNpmVersion() {
  console.log('📋 检查 npm 版本...');
  try {
    const npmVersion = execSync('npm --version', { encoding: 'utf-8' }).trim();
    const majorVersion = parseInt(npmVersion.split('.')[0]);
    
    if (majorVersion < 7) {
      console.error('❌ npm 版本过低，需要 >= 7.0.0');
      console.error(`   当前版本: ${npmVersion}`);
      process.exit(1);
    }
    
    console.log(`✅ npm 版本: ${npmVersion}`);
  } catch (error) {
    console.error('❌ 未找到 npm');
    process.exit(1);
  }
}

// 安装依赖
function installDependencies() {
  console.log('\n📦 安装项目依赖...');
  try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ 依赖安装完成');
  } catch (error) {
    console.error('❌ 依赖安装失败');
    process.exit(1);
  }
}

// 创建必要的目录
function createDirectories() {
  console.log('\n📁 创建必要的目录...');
  const dirs = [
    'dist-electron',
    'dist'
  ];
  
  dirs.forEach(dir => {
    const dirPath = path.join(__dirname, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`✅ 创建目录: ${dir}`);
    }
  });
}

// 检查 package.json
function checkPackageJson() {
  console.log('\n📋 检查 package.json...');
  const packageJsonPath = path.join(__dirname, 'package.json');
  
  if (!fs.existsSync(packageJsonPath)) {
    console.error('❌ 未找到 package.json');
    process.exit(1);
  }
  
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
  console.log(`✅ 项目名称: ${packageJson.name}`);
  console.log(`✅ 项目版本: ${packageJson.version}`);
}

// 显示后续步骤
function showNextSteps() {
  console.log('\n🎉 环境搭建完成！\n');
  console.log('📝 后续步骤:\n');
  console.log('1. 运行开发环境:');
  console.log('   npm run electron:dev\n');
  console.log('2. 构建生产版本:');
  console.log('   npm run build');
  console.log('   npm run build:electron');
  console.log('   npm run electron:prod\n');
  console.log('3. 查看 README.md 了解更多使用说明\n');
  console.log('📚 文档: README.md');
}

// 主函数
function main() {
  try {
    checkNodeVersion();
    checkNpmVersion();
    checkPackageJson();
    createDirectories();
    installDependencies();
    showNextSteps();
  } catch (error) {
    console.error('\n❌ 环境搭建失败:', error.message);
    process.exit(1);
  }
}

// 运行主函数
main();
