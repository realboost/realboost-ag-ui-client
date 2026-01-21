# CopilotKit + AG-UI Quick Reference

## 🚀 Getting Started

```bash
# Install and run
npm install
npm run dev

# Build for production
npm run build
npm start
```

**Access**: http://localhost:3060

## 📋 Key Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development servers (client + backend) |
| `npm run build` | Build for production |
| `npm start` | Run production build |
| `npm run docker-build` | Build Docker image |
| `npm run docker-run` | Run Docker container |

## 🎯 Architecture Quick View

```
┌──────────────┐
│  CopilotKit  │ ← Chat UI
└──────┬───────┘
       ↓
┌──────────────┐
│   AG-UI      │ ← Protocol Bridge
└──────┬───────┘
       ↓
┌──────────────┐
│ AgentMachine │ ← Agent Backend
└──────────────┘
```

## 🔧 Configuration

### Agent Endpoint
- **Default**: `http://localhost:5015`
- **Change**: Click "Connect A2A" button in header
- **Storage**: localStorage key `agui_a2a_endpoint`

### Environment Variables
```env
PORT=3060
NODE_ENV=development
AGENT_ENDPOINT=http://localhost:5015
```

## 💬 Using the Chat

### Example Queries
```
"Show weather in Austin"
"Display revenue analytics"
"Create a poll"
"Show dashboard metrics"
"What's my schedule?"
```

### Widget Buttons
Click any widget button in the main area to test without an agent.

## 🧩 Available Widgets

| Widget | Type | Trigger |
|--------|------|---------|
| 📈 Chart | Line/Bar/Pie | "Show revenue analytics" |
| 📊 Stats | Metrics | "Show dashboard metrics" |
| 📋 Poll | Interactive | "Create a poll" |
| 📅 Calendar | Schedule | "What's my schedule?" |
| 📦 Table | Data | "Show inventory table" |
| 🌤 Weather | External | "What's the weather?" |

## 🔍 Debugging

### View Events
Click "Events" button in header to see AG-UI protocol events in real-time.

### Mock Mode
Toggle "Mock Off/On" to switch between:
- **Mock Off**: Real agent connection
- **Mock On**: Local widget generators

### Console Logs
```javascript
// Server logs
npm run dev:server

// Check for errors
console.log() // Browser DevTools
```

## 🎨 Customization

### Chat UI
Edit `src/AppWithCopilot.jsx`:
```javascript
<CopilotSidebar
  labels={{
    title: "Your Title",
    initial: "Your greeting message"
  }}
/>
```

### Widget Styling
Widgets use inline styles and can be customized in:
- `src/components/widgets/[WidgetName].jsx`

### Adding Actions
```javascript
useCopilotAction({
  name: 'myAction',
  description: 'Description',
  parameters: [{ name: 'data', type: 'object' }],
  handler: ({ data }) => {
    // Your logic
  }
});
```

## 🛠️ Project Structure

```
├── src/
│   ├── AppWithCopilot.jsx    # Main app
│   ├── main.jsx              # Entry point
│   ├── components/
│   │   ├── chat/             # Chat components
│   │   └── widgets/          # Widget library
│   ├── agui/                 # AG-UI protocol
│   └── style/                # SCSS styles
├── server/
│   ├── index.js              # Express server
│   └── routes/
│       ├── copilotkit.js     # CopilotKit endpoint
│       └── proxy.js          # AG-UI proxy
└── public/                   # Static assets
```

## 📦 Dependencies

### Core
- `react` + `react-dom` - UI framework
- `@copilotkit/react-core` - CopilotKit core
- `@copilotkit/react-ui` - CopilotKit UI components
- `@ag-ui/client` + `@ag-ui/core` - AG-UI protocol

### UI
- `lucide-react` - Icon system
- `recharts` - Charts
- `sass` - Styling

### Server
- `express` - Web server
- `cors` - CORS middleware
- `node-fetch` - HTTP client

## 🚨 Troubleshooting

### Build Fails
```bash
rm -rf node_modules package-lock.json
npm install
```

### Port Already in Use
```bash
# Change port in package.json or .env
PORT=3061 npm run dev
```

### Agent Not Connecting
1. Check agent is running on configured endpoint
2. Verify firewall allows connection
3. Check Events panel for error messages
4. Try Mock Mode to verify UI works

### Widgets Not Showing
1. Check console for errors
2. View Events panel
3. Verify agent is sending STATE_SNAPSHOT events
4. Try Mock Mode with widget buttons

## 📚 Documentation

| Resource | Link |
|----------|------|
| Full Integration Guide | [COPILOTKIT_INTEGRATION_COMPLETE.md](./COPILOTKIT_INTEGRATION_COMPLETE.md) |
| Migration Summary | [MIGRATION_SUMMARY.md](./MIGRATION_SUMMARY.md) |
| CopilotKit Docs | https://docs.copilotkit.ai/ |
| AG-UI Protocol | https://www.copilotkit.ai/ag-ui |
| Lucide Icons | https://lucide.dev/ |

## 🎓 Learning Path

1. **Day 1**: Run the app, try example queries
2. **Day 2**: Connect to real agent, test widgets
3. **Day 3**: Customize chat UI and styling
4. **Day 4**: Add custom CopilotKit actions
5. **Day 5**: Build custom widgets

## 💡 Tips

- **Use Mock Mode** for UI development without agent
- **Watch Events** to understand AG-UI protocol
- **Check Logs** in terminal and browser console
- **Test Incrementally** - one widget at a time
- **Read the Docs** - CopilotKit has great examples

## ⚡ Performance

### Optimization Tips
1. Enable code splitting for large components
2. Use lazy loading for widgets
3. Minimize bundle size with tree-shaking
4. Cache agent responses when appropriate
5. Use production build for deployment

### Monitoring
- Check Events panel for message latency
- Monitor server logs for errors
- Use browser DevTools Performance tab
- Track widget render times

## 🔐 Security

### Best Practices
- Never expose API keys in client code
- Validate all agent responses
- Sanitize user input
- Use HTTPS in production
- Implement rate limiting
- Add authentication if needed

## 📝 Checklist: Adding a New Widget

- [ ] Create widget component in `src/components/widgets/`
- [ ] Export from `src/components/widgets/index.js`
- [ ] Register CopilotKit action in `AppWithCopilot.jsx`
- [ ] Add to WidgetRenderer switch statement
- [ ] Test in Mock Mode
- [ ] Test with real agent
- [ ] Document widget data structure
- [ ] Add example query
- [ ] Update this README if needed

---

**Quick Links**:
- 📖 [Full Docs](./COPILOTKIT_INTEGRATION_COMPLETE.md)
- 🔄 [Migration Guide](./MIGRATION_SUMMARY.md)
- 🌐 [CopilotKit](https://copilotkit.ai)
- 🤖 [AG-UI Protocol](https://www.copilotkit.ai/ag-ui)
