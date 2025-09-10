import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  Chip,
} from '@mui/material';
import {
  Chat as ChatIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
  Psychology as PsychologyIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { setSelectedTab } from '../../store/slices/uiSlice';
import { useCreateChatSessionMutation } from '../../services/api';

const drawerWidth = 240;

const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { selectedTab, sidebarOpen } = useAppSelector((state) => state.ui);
  const { currentSession, isConnected } = useAppSelector((state) => state.chat);
  const [createChatSession] = useCreateChatSessionMutation();

  const handleTabChange = (tab: 'chat' | 'analytics' | 'settings') => {
    dispatch(setSelectedTab(tab));
  };

  const handleNewChat = async () => {
    try {
      const result = await createChatSession({ userId: 'demo-user-' + Date.now() }).unwrap();
      console.log('New chat session created:', result);
    } catch (error) {
      console.error('Failed to create chat session:', error);
    }
  };

  const menuItems = [
    {
      id: 'chat',
      label: 'Chat',
      icon: <ChatIcon />,
      description: 'Start a conversation',
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: <AnalyticsIcon />,
      description: 'View insights and trends',
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <SettingsIcon />,
      description: 'Configure preferences',
    },
  ];

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={sidebarOpen}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
        },
      }}
    >
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <PsychologyIcon color="primary" />
          <Typography variant="h6" component="div">
            EmotionBot
          </Typography>
        </Box>
        <Chip
          label={isConnected ? 'Connected' : 'Disconnected'}
          color={isConnected ? 'success' : 'error'}
          size="small"
        />
      </Box>

      <List sx={{ flexGrow: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.id} disablePadding>
            <ListItemButton
              selected={selectedTab === item.id}
              onClick={() => handleTabChange(item.id as 'chat' | 'analytics' | 'settings')}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: 'primary.light',
                  '&:hover': {
                    backgroundColor: 'primary.light',
                  },
                },
              }}
            >
              <ListItemIcon>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.label}
                secondary={item.description}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider />

      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          Quick Actions
        </Typography>
        <List dense>
          <ListItem disablePadding>
            <ListItemButton onClick={handleNewChat}>
              <ListItemIcon>
                <ChatIcon />
              </ListItemIcon>
              <ListItemText primary="New Chat" />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>

      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary">
          Current Session: {currentSession ? 'Active' : 'None'}
        </Typography>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
