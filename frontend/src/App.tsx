import React from 'react';
import { Layout, Menu, ConfigProvider } from 'antd';
import { Routes, Route, Link } from 'react-router-dom';
import './App.css';
import ThemeSwitcher from './components/theme/ThemeSwitcher';

const { Header, Content, Footer } = Layout;

// 暂时导入占位组件，稍后会替换为实际页面
const Home: React.FC = () => <div>Home Page</div>;
const Login: React.FC = () => <div>Login Page</div>;
const Register: React.FC = () => <div>Register Page</div>;
const UserCenter: React.FC = () => <div>User Center</div>;
const SkinManager: React.FC = () => <div>Skin Manager</div>;
const CapeManager: React.FC = () => <div>Cape Manager</div>;
const SkinLibrary: React.FC = () => <div>Skin Library</div>;
const CapeLibrary: React.FC = () => <div>Cape Library</div>;
const AdminDashboard: React.FC = () => <div>Admin Dashboard</div>;

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          borderRadius: 8,
        },
      }}
    >
      <Layout className="app-layout">
        <Header className="app-header">
          <div className="app-logo">
            <Link to="/">Minecraft Auth</Link>
          </div>
          <Menu
            theme="dark"
            mode="horizontal"
            defaultSelectedKeys={['1']}
            className="app-menu"
          >
            <Menu.Item key="1">
              <Link to="/">首页</Link>
            </Menu.Item>
            <Menu.Item key="2">
              <Link to="/skin-library">皮肤库</Link>
            </Menu.Item>
            <Menu.Item key="3">
              <Link to="/cape-library">披风库</Link>
            </Menu.Item>
            <Menu.Item key="4">
              <Link to="/login">登录</Link>
            </Menu.Item>
            <Menu.Item key="5">
              <Link to="/register">注册</Link>
            </Menu.Item>
            <Menu.Item key="6">
              <Link to="/admin">管理中心</Link>
            </Menu.Item>
          </Menu>
          <div className="header-actions">
            <ThemeSwitcher />
          </div>
        </Header>
        <Content className="app-content">
          <div className="app-container">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/user" element={<UserCenter />} />
              <Route path="/skins" element={<SkinManager />} />
              <Route path="/capes" element={<CapeManager />} />
              <Route path="/skin-library" element={<SkinLibrary />} />
              <Route path="/cape-library" element={<CapeLibrary />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
            </Routes>
          </div>
        </Content>
        <Footer className="app-footer">
          Minecraft Auth Server ©{new Date().getFullYear()} Created by Trae AI
        </Footer>
      </Layout>
    </ConfigProvider>
  );
}

export default App;
