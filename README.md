# 🌊 Floatchat NextGen: 3D Intelligence & Argo-Driven Workflows

**Floatchat NextGen** is a high-performance, visually immersive conversational interface that bridges the gap between modern WebGL graphics and event-driven backend orchestration. Built on a foundation of **Three.js** and **Argo Workflows**, it provides an "intelligent" 3D environment where data and dialogue converge.

![Project Preview](image.png)

## 🚀 Key Features

- **🌐 Interactive 3D Earth Engine**: A custom high-fidelity 3D Earth model rendered in WebGL, featuring dynamic data hubs and orbital laser animations.
- **⚡ Reactive Data Arcs**: Real-time visual feedback! Every message triggers a global data transmission arc across the globe.
- **💎 Glassmorphism UI**: A premium, frosted-glass chat interface designed for maximum aesthetics and modern feel.
- **🏗️ Argo-Powered Architecture**: Designed to interface with **Argo Workflows** and **Argo Events** for scalable, containerized backend data processing.
- **🛠️ TypeScript Core**: Fully type-safe implementation for robust and maintainable development.

---

## 🏗️ System Architecture

### Frontend (User Interface)
The frontend is built as a lightweight, reactive overlay using:
- **Vite**: Ultra-fast build tool and dev server.
- **Three.js**: Custom WebGL rendering for the 3D environment.
- **Three-Globe**: Intelligent mapping engine for geographical data plotting.
- **TypeScript**: Ensuring strict typing and architectural clarity.

### Backend (Orchestration)
The system is architected to integrate with a cloud-native backend:
1. **Argo Events**: Listens for chat payloads and triggers the processing pipeline.
2. **Argo Workflows**: Executes a Directed Acyclic Graph (DAG) for prompt processing, LLM inference, and data retrieval.
3. **Redis**: Manages real-time state and WebSocket session mapping for streaming responses.

---

## 🛠️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [Git](https://git-scm.com/)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Mr-Vicky-06/floatChar_argo.git
   cd floatChar_argo
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

---

## 🎨 Visual Engine Details

The 3D Scene Manager handles:
- **GLTFLoader**: Asynchronous loading of the 45MB Earth Atlas model.
- **Pulse Rings**: Geographical data markers at London, Tokyo, NYC, Mumbai, and Sydney.
- **Orbital Arcs**: Dynamic Bézier curves animated via a custom shader pipeline when a user interacts.

---

## 🤝 Contributing

Contributions are welcome! If you have a "super duper cool" feature idea, feel free to fork and PR.

## 📝 License

This project is licensed under the MIT License.

---

Created with ❤️ by **Mr-Vicky-06** and **Antigravity AI**.
