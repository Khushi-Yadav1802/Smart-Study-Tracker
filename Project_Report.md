# Project Report: Smart Study Tracker

## 1. Introduction
In today's fast-paced educational environment, students often struggle to allocate their time efficiently across multiple subjects. The **Smart Study Tracker** was conceptualized to solve this problem by providing a centralized dashboard for tracking study time, visualizing progress, and leveraging artificial intelligence for instant academic assistance. 

## 2. Objectives
*   To build a distraction-free, time-tracking environment for students.
*   To visually represent learning data to encourage consistency and highlight strengths/weaknesses.
*   To integrate an AI assistant capable of providing context-aware answers based on user-provided syllabuses or notes.
*   To ensure user data privacy by utilizing client-side storage without the need for an external database.

## 3. System Architecture and Methodology
The application follows a modern Single Page Application (SPA) architecture utilizing **React.js**. 
*   **Frontend Tier:** Manages UI rendering and state (React Hooks). Custom CSS implements a glassmorphism aesthetic.
*   **Data Tier:** Utilizes the browser's native `localStorage` API to serialize and persist session arrays, custom subjects, and user profiles in JSON format.
*   **External API Tier:** Connects securely to the Google Gemini 1.5 Flash REST API to process multimodal inputs (text, images, PDFs) for the virtual assistant feature.

## 4. Key Modules
1.  **User Profile Module:** Allows customization of name, goals, and profile pictures (converted to base64 for local storage).
2.  **Timer & Session Module:** A reactive timer that logs study durations to specific subjects and triggers state updates for charts.
3.  **Analytics Module:** Uses Recharts to parse historical session data into meaningful insights (Last 7 Days Bar Chart, All-Time Subject Pie Chart).
4.  **AI Assistant Module:** A floating Action Button (FAB) that opens a chat interface, allowing users to upload documents and query the Gemini AI model.

## 5. Conclusion
The Smart Study Tracker successfully demonstrates the integration of modern web technologies with advanced AI APIs. It empowers students to take control of their learning habits through data visualization while offering immediate, personalized academic support.

## 6. Future Enhancements
*   Implementation of a backend database (e.g., Firebase or MongoDB) for cross-device syncing.
*   Social features to compare study streaks with peers.
*   Integration with external calendars (Google Calendar) for automated study scheduling.
