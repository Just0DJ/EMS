# ⚡ Electricity Management System (EMS)

> A modern, minimal, and data-driven web dashboard to analyze and visualize college electricity consumption — building-wise, vendor-wise, and time-wise.

![Dashboard Preview](https://electricityms.netlify.app/preview.png)
*(Sample UI — hosted on Netlify)*

---

## 🚀 Live Demo
🌐 **[electricityms.netlify.app](https://electricityms.netlify.app/)**  
> Hosted on **Netlify** — optimized for desktop and mobile viewing.

---

## 📊 Overview

This project provides an **interactive electricity usage analytics system** that extracts data from Excel/CSV files, performs automatic calculations, and visualizes trends through dynamic charts and cards.

It’s designed for **college campuses, vendors, and facility teams** to monitor and compare **daily, monthly, and yearly electricity bills** with ease.

---

## 🧠 Features

✅ **Automated Data Extraction**
- Upload Excel or CSV files directly.  
- Parses and cleans data for analysis.

✅ **Smart Analytics**
- Calculates total usage, cost, and average per unit.  
- Compares readings over time (daily/monthly/yearly).

✅ **Graphical Representation**
- Dynamic charts powered by Chart.js / Recharts.  
- Bar, Line, Pie, and Funnel visualizations.

✅ **Modern UI**
- Minimal, responsive dashboard.  
- Smooth transitions and interactive hover effects.

✅ **Export & Reports**
- Export data and analytics as CSV or PDF.  
- Insights such as *“Top energy-consuming building”*.

---

## 🧩 Dashboard Widgets

| Widget | Description |
|:--|:--|
| 💰 **Total Cost** | Displays total cost of selected period |
| ⚙️ **Total Units (kWh)** | Shows total energy consumed |
| 📆 **Monthly/Yearly Switch** | Toggle data view by duration |
| 📈 **Usage Trends** | Line chart for month-wise usage |
| 🏢 **Top Buildings** | List or pie chart by consumption share |
| 📊 **Daily Funnel** | Day-wise energy usage comparison |
| 📤 **Export Data** | Download processed CSV or analytics report |

---

## 🛠️ Tech Stack

| Layer | Technology |
|:------|:------------|
| **Frontend** | React.js + TailwindCSS |
| **Charts & Graphs** | Chart.js / Recharts |
| **Data Parsing** | PapaParse / XLSX.js |
| **Hosting** | Netlify |
| **Optional Backend** | Flask / Node.js (for DB storage or API endpoints) |

---

## 📁 Data Format

Upload `.csv` or `.xlsx` files with the following columns:

| Column | Description |
|:--|:--|
| Building / Vendor Name | Identifier for the unit |
| Current Reading | Latest electricity meter reading |
| Previous Reading | Last recorded meter reading |
| Difference | Auto-calculated (Current - Previous) |
| Multiplication Factor | Factor to compute total usage |
| Total Units (kWh) | Adjusted unit reading |
| Per Unit Cost (₹) | Cost per kWh |
| Total Cost | Computed final amount |

---

## 🧮 Core Calculations

text
Difference = Current Reading – Previous Reading
Total Units (kWh) = Difference × Multiplication Factor
Total Cost = Total Units × Per Unit Cost

📷 UI Inspiration
The dashboard follows a minimal, futuristic design similar to:
Apple-style white layout
Rounded cards with black and green accents
Focus on clarity and readability

🧰 Installation & Setup
# Clone the repository
git clone https://github.com/yourusername/electricity-management-system.git
# Navigate to the folder
cd electricity-management-system
# Install dependencies
npm install
# Run the development server
npm run dev
The app will be available on http://localhost:5173/ or similar.


🌐 Deployment
This project is hosted on Netlify.
To deploy your own instance:
Fork this repository.
Connect to Netlify.
Set build command: npm run build
Publish directory: dist/

💡 Future Enhancements
 User Authentication (Vendor/Student login)
 Real-time IoT-based live readings
 AI-based prediction of next month’s bill
 Multi-campus comparison dashboard
 Email/SMS bill summaries


🤝 Contributing
Pull requests are welcome!
For major changes, please open an issue first to discuss what you'd like to change.

📜 License
This project is licensed under the MIT License — feel free to use and modify.

👨‍💻 Author
Diwaakar J (DJ)
Mechanical Engineer | Developer | Designer
📍 Chennai, India
🔗 LinkedIn • Portfolio

“Empowering smart energy management through simple visualization.” ⚡
