# Performance Documentation 
This document explains how fast the frontend should load and how we check performance using Cypress and Lighthouse.  
Live site: https://purple-stage-door-productions-gnxl.onrender.com/

---

## 1. What “Performance” Means for Our App

- The website should load **quickly**.
- Pages shouldn’t freeze or lag.
- API calls should respond in a reasonable amount of time. But since using render free version, backend api might take a few seconds to load
- Important user actions like login, navigation, or submitting forms should feel **smooth**.

---

## 2. Cypress Performance Timeouts 

We use Cypress for testing.  
The timeouts below are set based on how fast the app is expected to respond.

### **Cypress Timeouts Used**
- **Page load timeout:** 30 seconds  
  (The whole page should finish loading within this time.)
- **Command timeout:** 10 seconds  
  (Clicking buttons, typing, or loading content should finish before this.)

### API Responses
- Ideally: **under 800ms**
- Maximum acceptable: **1.5 seconds**

If a test fails because of timeouts, it's usually a sign that something under manual action performance is missing out.

---

## 3. Lighthouse Performance Requirements

Lighthouse is used to check how fast the app loads and how well it performs.

### **Lighthouse Score Targets**
- **Overall Performance Score:** 85+
- **LCP (Largest Contentful Paint):** under 2.5 seconds  
- **FID (First Input Delay):** under 100ms  
  (The app responds quickly when the user taps or clicks.)
- **CLS (Cumulative Layout Shift):** under 0.1  

These scores help us keep the site smooth and user-friendly.

---

## 4. Expected Speed for User Actions

| Action | Expected Speed |
|--------|----------------|
| Login | 1–2 seconds |
| Switch pages | 1 second or less |
| Loading dashboard | 1–3 seconds |
| Creating or updating something | Under 2 seconds |

If these actions take much longer, something may be wrong except the backend loading might take time.

---

## 5. Final Summary

- Cypress tests include timeouts based on **real experience** of how fast the app should be.
- Lighthouse is used to measure real performance of


# Lighthouse Performance Results (Desktop)

This section summarizes Lighthouse audits run on the deployed frontend:  
https://purple-stage-door-productions-gnxl.onrender.com/

Each page is measured using the following metrics:

- **Performance**  
- **Accessibility**  
- **Best Practices**  
- **SEO**

---

## **1. Public Pages**

| Page | Performance | Accessibility | Best Practices | SEO |
|------|-------------|---------------|----------------|-----|
| Home Page | 100 | 100 | 78 | 91 |
| Announcements | 97 | 88 | 78 | 91 |
| Events | 99 | 88 | 78 | 91 |
| Join Us / Sign Up | 100 | 100 | 78 | 91 |
| Sign In | 100 | 92 | 78 | 91 |
| Forgot Password | 100 | 85 | 78 | 91 |

---

## **2. Staff / Admin – Member & Volunteer Management**

| Page | Performance | Accessibility | Best Practices | SEO |
|------|-------------|---------------|----------------|-----|
| Add Member | 100 | 93 | 78 | 91 |
| Add Volunteer | 100 | 86 | 74 | 91 |
| Manage Members | 99 | 100 | 78 | 91 |
| Manage Volunteers | 99 | 100 | 78 | 91 |

---

## **3. Admin – Event & Announcement Management**

| Page | Performance | Accessibility | Best Practices | SEO |
|------|-------------|---------------|----------------|-----|
| Create Event | 95 | 85 | 78 | 91 |
| Create Announcement | 99 | 92 | 78 | 91 |
| Google Forms (Admin) | 99 | 88 | 78 | 91 |
| Update Announcement | 87 | 85 | 78 | 91 |
| Manage Event (Event Details) | 97 | 88 | 78 | 91 |
| Edit Events | 86 | 85 | 78 | 91 |
| Manage Confirmed Event Attendees | 99 | 88 | 78 | 91 |

---

## **4. My STAR Profile Pages (Role-Based)**

| Role | Performance | Accessibility | Best Practices | SEO |
|------|-------------|---------------|----------------|-----|
| Admin/Staff – My STAR Profile | 85 | 92 | 78 | 91 |
| Member – My STAR Profile | 89 | 95 | 74 | 91 |
| Volunteer – My STAR Profile | 90 | 91 | 74 | 91 |


---

## **Summary**

- **Overall performance is excellent**, with most pages scoring **95–100**.  
- **Accessibility** remains strong, typically **85–100**.  
- **Best Practices** ratings remain steady at **74–78**, suggesting minor improvements may be possible.  
- **SEO** scores are consistent at **91** across all pages.  

These Lighthouse results validate that the application meets the performance expectations defined for this project.
