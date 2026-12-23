# Project Rebirth
**Original project link in French**: https://gitlab.sorbonne-paris-nord.fr/12201950/rebirth

Rebirth is a comprehensive platform for managing and displaying video game data. It collects, processes, and visualizes game data to offer an interactive and dynamic web experience for users. This project combines a robust backend with a feature-rich frontend.

## Features

### Backend
- **Data Collection**: Retrieves data via APIs such as RAWG and IGDB, ensuring up-to-date and detailed information.
- **Database Management**: Integration with MongoDB and data schemas for games and filters.
- **API Services**:
        - Search for games based on various attributes (title, genre, developer, etc.).
        - Retrieve top-rated games, new releases, or games based on filters such as themes or platforms.
  
### Frontend
- **Responsive Design**: Developed with React for dynamic and user-friendly interactions.
- **Search and Filters**: Comprehensive search functionality with advanced filters (genres, themes, etc.).
- **Game Details**: Detailed information pages for each game, including ratings, descriptions, and multimedia content.
- **Authentication**: User management with features such as login, registration, and account settings.

## Project Structure 
```
Rebirth/
├── GenerateDATA1.0/
│   ├── Overview: Contains scripts and JSON files for initial data collection via the RAWG API.
│   └── Tracks progress using a tracking file and stores game data in JSON format.
├── GenerateDATA2.0/
│   ├── Overview: Contains advanced scripts for data collection, including multilingual support and data translation.
│   └── Includes tools for cleaning, translating, and processing game data from the IGDB API.
├── backend/
│   ├── .gitignore                   # File to exclude files/folders from Git version control
│   ├── GamesDATA.json               # JSON file containing game data
│   ├── api.js                       # Main file for API routes
│   ├── api_functions.js             # File containing the main functions used by the API
│   ├── genUser.js                   # Script to generate dummy users
│   ├── index.js                     # Script to import JSON data into MongoDB
│   ├── jest.config.js               # Jest configuration for tests
│   ├── package.json                 # Backend dependencies configuration file
│   ├── package-lock.json            # Backend dependencies lock file
│   ├── .env.example                 # Copy to .env and fill in the secret keys (JWT, etc.)
│   ├── models/                      # Mongoose models for MongoDB
│   │   ├── Comment.js               # Schema for comments
│   │   ├── Game.js                  # Schema for game data
│   │   ├── User.js                  # Schema for users
│   │   └── filters.js               # Schema for search filters
│   ├── _tests_/                     # Folder containing tests
│   │   ├── integration/
│   │   │   └── app.test.js          # Integration tests for global functionalities
│   │   └── unit/
│   │       └── unit_test.test.js    # Unit tests for specific functions
├── mygamelist
│   ├── README.
│   ├── babel.config.
│   ├── cookies.
│   ├── jest.config.
│   ├── vite.config.
│   ├── package.json                 # Frontend dependencies and scripts
│   ├── public
│   │   ├── index.
│   │   ├── manifest.json            # Configuration file for PWA
│   │   ├── robots.txt               # Directives for search engine robots
│   │   └── images
│   ├── server
│   │   ├── API_Documentation.docx
│   │   ├── app.js                   # Node.js server script
│   │   ├── Schemas/                 # Contains schemas used for MongoDB
│   │   └── __tests__/               # Folder for integration and unit tests
│   └── src
│       ├── App.js
│       ├── components/              # Folder for React components
├── schema/
│   ├── database_schema/             # Database schemas
│   │   └── database_schema.drawio   # Database schema diagram
│   ├── sequence_schema/             # Sequence diagrams
│       ├── Game Search.txt
│       ├── User Interaction.txt
│       └── User Management.txt
├── GamesDATA.json
├── progress.json
├── README.md
```

## Technologies Used

### Backend
- **Node.js**: API server and business logic.
- **Express.js**: Middleware for API endpoints.
- **MongoDB**: NoSQL database for game and filter data.
- **Mongoose**: Object-Document Mapping for MongoDB.

### Frontend
- **React**: User interface development.
- **CSS**: Styling for components and pages.

### Additional Tools
- **Jest** : Testing framework.
- **Concurrently** : Simultaneous execution of multiple scripts during development.

## Installation

1. Clone the repository:
```bash
git clone https://gitlab.sorbonne-paris-nord.fr/12201950/rebirth.git
cd rebirth
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../mygamelist
npm install
```
4. Start database (in the project root folder):
```bash
npm run bdd
```

5. Start the project (in the project root folder):
```bash
npm run start
```

5. Open http://localhost:3000 to view the application (this usually happens automatically).

## Usage
- Search for games by title, genre, publisher, and other attributes.
- View detailed information about specific games.
- Manage user accounts and personalized game lists.

## License
This project is licensed under MIT.
