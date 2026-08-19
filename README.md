# Smart Study Tracker

## Project Title and Brief Description
**Smart Study Tracker** is a comprehensive, responsive web application designed to help students optimize their productivity and track their daily learning habits. The application provides a personalized dashboard featuring a live study timer, dynamic data visualizations of weekly progress, and long-term subject statistics. A standout feature of the project is the integration of a context-aware AI Virtual Assistant (powered by Google Gemini), which allows users to upload syllabus documents or notes and receive tailored, intelligent answers to their academic queries.

## Technology Stack and Tools Used
*   **Frontend Framework:** React.js (with React Hooks for state management)
*   **Styling & UI:** Vanilla CSS with custom Glassmorphism aesthetics, Lucide-React for modern iconography
*   **Data Visualization:** Recharts library (Bar Charts, Pie Charts)
*   **Artificial Intelligence:** Google Gemini 1.5 Flash API
*   **Data Persistence:** Client-side LocalStorage
*   **Build Tool:** Vite

## Features and Functionalities Implemented
*   **Live Study Timer:** A real-time timer to track study sessions for existing or custom subjects.
*   **Interactive Dashboard & Analytics:** Dynamic pie charts for subject breakdown and bar charts for weekly learning progress.
*   **Context-Aware AI Assistant:** Integrated Gemini AI chatbot capable of analyzing uploaded images/PDFs (like syllabuses or notes) to answer specific questions.
*   **Local Data Persistence:** Complete privacy and security by storing user profiles, custom subjects, and session history locally in the browser.
*   **User Profile Management:** Customizable user profiles with avatar uploads and academic goal tracking.
*   **Modern Aesthetics:** Fully responsive UI featuring glassmorphism elements and an intuitive dark/light mode toggle.

## Installation/Execution Steps to Run the Project
1.  **Clone or Download the Repository:** Extract the source code to your local machine.
2.  **Install Node.js:** Ensure that Node.js (version 14 or above) is installed on your system.
3.  **Install Dependencies:** Open your terminal in the project root directory and run:
    ```bash
    npm install
    ```
4.  **Set Up the Environment Variable:** 
    *   Create a `.env` file in the root directory.
    *   Add your Gemini API Key as follows: `VITE_GEMINI_API_KEY=your_api_key_here`
5.  **Run the Development Server:**
    ```bash
    npm run dev
    ```
6.  **Access the Application:** Open your browser and navigate to the URL provided in the terminal (usually `http://localhost:5173/`).
