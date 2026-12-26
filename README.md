# CSE370_LabProject_G11
Project: MULTI-VENDOR REPAIR SERVICE WEB APP

Technology: TailwindCSS, ReactJS, Express, MySQL

## Final 9 Features

1. Browse Service Provider Directory – Display all available repair service providers with their business name, contact information, location and estimated prices.

2. Categorize Repair Services – Organize repair services into categories such as Electronics, Home Appliances, Bicycle, Furniture and General Maintenance.

3. Search Providers by Area – Allow customers to find repair service providers based on their city, area or location.

4. Filter Providers by Service Type and Price – Filter providers based on repair category, specific service and estimated price range.

5. Compare Service Prices – Allow customers to compare estimated repair prices from multiple providers offering the same service.

6. Submit Repair Inquiry Without Login and Provider Dashboard – Allow customers to submit repair requests by providing their name, phone number, service type and problem description. Generate a unique reference number automatically. Each inquiry goes to the chosen provider's own dashboard (`/provider`), which the provider opens with their shop name and phone number to see only the inquiries sent to their shop.

7. Track Repair Inquiry Using Reference Number and Customer Reviews – Allow customers to check their inquiry status using their reference number and phone number. After the repair is completed, the customer can give a star rating and review from the same page, once per inquiry. Reviews appear on the reviews page, in the provider's average rating and on the provider dashboard.

8. Manage Repair Status by Admin and Provider – Provide a management dashboard to view all inquiries and update repair statuses (Pending, Accepted, In Progress, Completed, Rejected). Providers can accept, reject, start and complete their own inquiries from their dashboard. Every change is saved to the status history and shown to the customer.

9. Generate Service Demand and Pricing Reports – Generate reports showing total inquiries, popular repair categories, provider demand, average service prices and monthly service demand.

## Group Contributions

| Member | Features |
| --- | --- |
| Safin | 1. Browse Service Provider Directory<br>4. Filter Providers by Service Type and Price<br>7. Track Repair Inquiry Using Reference Number and Customer Reviews |
| Dhrubo | 2. Categorize Repair Services<br>5. Compare Service Prices<br>8. Manage Repair Status by Admin and Provider |
| Abhishek | 3. Search Providers by Area<br>6. Submit Repair Inquiry Without Login and Provider Dashboard<br>9. Generate Service Demand and Pricing Reports |

Database focus:

Relational database design (NO ORM)

Primary and foreign keys

One-to-many and many-to-many relationships

SQL JOINs

CRUD Operations 

Subqueries

Aggregate functions (COUNT, AVG, SUM)

GROUP BY and ORDER BY

Data filtering and status tracking
