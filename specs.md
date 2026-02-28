# **Landing Page Tracking System — Take-Home Project**

## **Overview**

Build a multi-service landing page system with A/B testing, metrics tracking, and an admin dashboard. The system should demonstrate your ability to deliver production-ready software across multiple services that work together end-to-end.

This project should take approximately **1-2 hours**. You are encouraged to use AI-assisted development tools.

---

## **What You're Building**

You are building four services that work together as a cohesive system:

### **Service 1: Landing Page**

A user-facing landing page. When a visitor arrives, the page requests a variant assignment from the A/B Test Service and renders accordingly. User interactions on the page (clicks, form submissions, page views, etc.) are tracked as events sent to the Metrics Service.

The landing page content and behavior should vary based on the assigned A/B test variant.

### **Service 2: Metrics Service**

A backend service that ingests event data from the landing page. It stores events and exposes an API that the Admin App can query to retrieve aggregated stats. Events should include enough context to be filterable — at minimum by variant and event type.

### **Service 3: Admin Application**

A web-based admin interface with two core responsibilities:

1. **Feature Toggles** — A set of controls (2-3 minimum) that modify the landing page experience. These might include enabling/disabling page sections, swapping copy, changing CTA destinations, or toggling A/B tests on and off. The specifics are up to you.  
2. **Stats Dashboard** — A view that pulls data from the Metrics Service and displays it. The admin should be able to see how variants are performing relative to each other.

### **Service 4: A/B Test Assignment Service**

A service responsible for assigning visitors to experiment variants. The landing page calls this service on load to determine which variant to render. Assignments should be consistent — the same visitor should see the same variant on repeat visits. The Admin App configures experiments through this service.

---

## **Requirements**

* **Docker Compose** — All four services must be defined in a single docker-compose.yml and start with docker compose up. This is how your work will be reviewed.  
* **End-to-End Functionality** — Every service must be functional and connected. A reviewer should be able to: visit the landing page, see variant-specific content, observe events flowing into the metrics service, toggle features in the admin, and view stats in the admin dashboard.  
* **Production-Ready Code** — Write code as if it were going to production. This means thoughtful error handling, security considerations, clean architecture, and clear separation of concerns. This project — and the role — values production readiness.

---

## **Technical Decisions**

You have full latitude on technology choices — languages, frameworks, databases, and libraries are all up to you. Make strong choices and be prepared to discuss them.

The only hard constraint is that the system runs via Docker Compose.

---

## **Deliverables**

1. A repository containing all source code for the four services  
2. A docker-compose.yml at the project root that starts the entire system  
3. A README.md with:  
   * Brief architecture description  
   * How to start the system  
   * Any design decisions worth noting  
   * Describe why you believe this is production ready code and what you did to ensure that

---

## **What We're Looking For**

We are evaluating your ability to deliver a working, production-quality system. A smaller set of well-implemented features is far more valuable than a sprawling set of half-finished ones.

