-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Oct 20, 2025 at 05:29 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `asset_management_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `assets`
--

CREATE TABLE `assets` (
  `id` int(11) NOT NULL,
  `asset_number` varchar(50) NOT NULL,
  `type` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `assigned_to` int(11) DEFAULT NULL,
  `status` enum('available','checked_out','issued','loaned','maintenance','retired') NOT NULL DEFAULT 'available',
  `location` varchar(255) DEFAULT NULL,
  `purchase_date` date DEFAULT NULL,
  `serial_number` varchar(255) DEFAULT NULL,
  `module_or_mac` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `created_by` int(11) DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `condition_status` enum('excellent','good','fair','poor','damaged') DEFAULT 'good',
  `warranty_expiry` date DEFAULT NULL,
  `supplier` varchar(255) DEFAULT NULL,
  `cost` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `assets`
--

INSERT INTO `assets` (`id`, `asset_number`, `type`, `description`, `assigned_to`, `status`, `location`, `purchase_date`, `serial_number`, `module_or_mac`, `created_at`, `created_by`, `updated_at`, `condition_status`, `warranty_expiry`, `supplier`, `cost`) VALUES
(1, 'NWCWKS151449', 'laptop', 'Cashier', NULL, 'available', 'Oshakati', '2025-09-03', 'nw1234w', 'hp', '2025-09-08 15:29:18', 2, '2025-09-08 15:29:18', 'good', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `asset_categories`
--

CREATE TABLE `asset_categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `entrance_exit_daily_summary`
--

CREATE TABLE `entrance_exit_daily_summary` (
  `id` int(11) NOT NULL,
  `date` date NOT NULL,
  `total_check_ins` int(11) NOT NULL DEFAULT 0,
  `total_check_outs` int(11) NOT NULL DEFAULT 0,
  `company_laptops_in` int(11) NOT NULL DEFAULT 0,
  `company_laptops_out` int(11) NOT NULL DEFAULT 0,
  `personal_laptops_in` int(11) NOT NULL DEFAULT 0,
  `personal_laptops_out` int(11) NOT NULL DEFAULT 0,
  `officer_id` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `entrance_exit_logs`
--

CREATE TABLE `entrance_exit_logs` (
  `id` int(11) NOT NULL,
  `asset_number` varchar(50) DEFAULT NULL,
  `laptop_type` enum('company','personal') NOT NULL,
  `employee_name` varchar(255) NOT NULL,
  `laptop_brand` varchar(100) DEFAULT NULL,
  `laptop_model` varchar(100) DEFAULT NULL,
  `serial_number` varchar(255) DEFAULT NULL,
  `action` enum('check_in','check_out') NOT NULL,
  `timestamp` datetime NOT NULL DEFAULT current_timestamp(),
  `officer_id` int(11) NOT NULL,
  `officer_name` varchar(255) NOT NULL,
  `location` varchar(255) DEFAULT 'Main Entrance',
  `purpose` varchar(255) DEFAULT NULL,
  `condition` enum('excellent','good','fair','poor','damaged') DEFAULT 'good',
  `notes` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `helpdesk_comments`
--

CREATE TABLE `helpdesk_comments` (
  `id` int(11) NOT NULL,
  `ticket_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `comment` text NOT NULL,
  `is_internal` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `attachment_path` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `helpdesk_tickets`
--

CREATE TABLE `helpdesk_tickets` (
  `id` int(11) NOT NULL,
  `ticket_number` varchar(20) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `status` enum('open','in_progress','waiting_for_user','resolved','closed','cancelled') NOT NULL DEFAULT 'open',
  `priority` enum('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
  `category` varchar(100) DEFAULT NULL,
  `subcategory` varchar(100) DEFAULT NULL,
  `created_by` int(11) NOT NULL,
  `assigned_to` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `resolved_at` datetime DEFAULT NULL,
  `closed_at` datetime DEFAULT NULL,
  `resolution` text DEFAULT NULL,
  `tags` varchar(500) DEFAULT NULL,
  `attachment_count` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `locations`
--

CREATE TABLE `locations` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `address` text DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `logs`
--

CREATE TABLE `logs` (
  `id` int(11) NOT NULL,
  `action` varchar(100) NOT NULL,
  `message` text NOT NULL,
  `user` varchar(255) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `timestamp` datetime NOT NULL DEFAULT current_timestamp(),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `logs`
--

INSERT INTO `logs` (`id`, `action`, `message`, `user`, `user_id`, `timestamp`, `ip_address`, `user_agent`) VALUES
(1, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', 2, '2025-09-09 07:04:13', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'),
(2, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-09 07:06:24', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'),
(3, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-09 07:52:14', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'),
(4, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-09 08:22:16', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'),
(5, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-09 09:09:15', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'),
(6, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-09 09:11:22', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'),
(7, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', 2, '2025-09-09 09:12:06', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'),
(8, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-09 09:43:04', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'),
(9, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-09 11:47:14', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'),
(10, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-10 02:38:17', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'),
(11, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-10 03:32:30', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'),
(12, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', 2, '2025-09-10 03:42:21', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'),
(13, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', 1, '2025-09-10 10:08:55', '', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'),
(14, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', NULL, '2025-09-10 11:47:09', NULL, NULL),
(15, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', NULL, '2025-09-10 11:53:17', NULL, NULL),
(16, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', NULL, '2025-09-10 12:02:24', NULL, NULL),
(17, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', NULL, '2025-09-10 12:16:01', NULL, NULL),
(18, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', NULL, '2025-09-10 12:22:25', NULL, NULL),
(19, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', NULL, '2025-09-10 12:27:34', NULL, NULL),
(20, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', NULL, '2025-09-10 12:41:34', NULL, NULL),
(21, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', NULL, '2025-09-10 12:55:19', NULL, NULL),
(22, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', NULL, '2025-09-10 13:01:23', NULL, NULL),
(23, 'login', 'User tjivikuaM@namwater.com.na logged in', 'tjivikuaM@namwater.com.na', NULL, '2025-09-10 14:20:54', NULL, NULL),
(24, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', NULL, '2025-09-10 14:30:15', NULL, NULL),
(25, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', NULL, '2025-09-10 14:32:12', NULL, NULL),
(26, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', NULL, '2025-10-20 02:51:12', NULL, NULL),
(27, 'login', 'User louwS@namwater.com.na logged in', 'louwS@namwater.com.na', NULL, '2025-10-20 02:58:35', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `maintenance_records`
--

CREATE TABLE `maintenance_records` (
  `id` int(11) NOT NULL,
  `asset_id` int(11) NOT NULL,
  `maintenance_type` enum('preventive','corrective','inspection','upgrade') NOT NULL,
  `description` text NOT NULL,
  `performed_by` int(11) DEFAULT NULL,
  `performed_at` datetime NOT NULL DEFAULT current_timestamp(),
  `next_maintenance_date` date DEFAULT NULL,
  `cost` decimal(10,2) DEFAULT NULL,
  `supplier_id` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `suppliers`
--

CREATE TABLE `suppliers` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `contact_person` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `system_settings`
--

CREATE TABLE `system_settings` (
  `id` int(11) NOT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `setting_type` enum('string','integer','boolean','json') NOT NULL DEFAULT 'string',
  `description` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `transactions`
--

CREATE TABLE `transactions` (
  `id` int(11) NOT NULL,
  `asset_id` int(11) NOT NULL,
  `asset_number` varchar(50) NOT NULL,
  `action` enum('in','out','issue','loan','return','maintenance','transfer') NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `user_name` varchar(255) DEFAULT NULL,
  `timestamp` datetime NOT NULL DEFAULT current_timestamp(),
  `location` varchar(255) DEFAULT NULL,
  `condition` enum('excellent','good','fair','poor','damaged') DEFAULT NULL,
  `reason` text DEFAULT NULL,
  `issued_to` varchar(255) DEFAULT NULL,
  `return_date` datetime DEFAULT NULL,
  `due_date` datetime DEFAULT NULL,
  `notes` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `firstname` varchar(100) DEFAULT NULL,
  `surname` varchar(100) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `role` enum('user','officer','admin') NOT NULL DEFAULT 'user',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `last_login` datetime DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `firstname`, `surname`, `email`, `role`, `created_at`, `updated_at`, `last_login`, `is_active`) VALUES
(1, 'louwS@namwater.com.na', '$2b$10$In59Y14cRlyKuOtLNqHgHuMJ5Gq.7vil.VfBiYxICy6SZQquElniu', 'Shadie', 'Louw', 'louwS@namwater.com.na', 'admin', '2025-09-08 14:19:55', '2025-09-08 15:00:17', NULL, 1),
(2, 'tjivikuaM@namwater.com.na', '$2b$10$avJOM0m/M3gpmJXmrkhU2eu82czGf1fMQJ6YgAlf/pP1k9LMTvRUC', 'Tjivikua', 'Mc-Claude', 'tjivikuaM@namwater.com.na', 'admin', '2025-09-08 14:19:55', '2025-09-08 15:00:17', NULL, 1),
(3, 'AssetmanagementAD', '$2b$10$kSKE74lkA6hwEwmBee5czOxbY09Sagwk5o1nelXJyWwVMHzZDVd5i', 'Asset', 'Management', 'assetmanagement@namwater.com.na', 'admin', '2025-09-08 14:19:55', '2025-09-08 15:00:17', NULL, 1),
(4, 'shihepoV@namwater.com.na', '$2b$10$AVPPF.068IRqScIBwFnNyO8LQbk0wLMlcF0hMdt0bzLXPrLl64jgi', 'Veronika', 'Shihepo', 'shihepoV@namwater.com.na', 'admin', '2025-09-08 14:19:55', '2025-09-08 15:00:17', NULL, 1),
(5, 'officer1@namwater.com.na', '$2b$10$AKwCAw0Bfp3ZgGjz0beKxO7OZugW2wpMOHXtlM/AfL664dQZW7MMS', NULL, NULL, 'officer1@namwater.com.na', '', '2025-09-08 14:19:55', '2025-09-08 15:00:18', NULL, 1),
(6, 'officer2@namwater.com.na', '$2b$10$oiLyxHjUivS8Re2QdmCEL.VhDqyDiMxsPXTH/kQ.yCZ9442QhPQra', NULL, NULL, 'officer2@namwater.com.na', '', '2025-09-08 14:19:55', '2025-09-08 15:00:18', NULL, 1);

-- --------------------------------------------------------

--
-- Table structure for table `user_sessions`
--

CREATE TABLE `user_sessions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `session_token` varchar(255) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `expires_at` datetime NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `assets`
--
ALTER TABLE `assets`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `asset_number` (`asset_number`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_type` (`type`),
  ADD KEY `idx_location` (`location`),
  ADD KEY `idx_assigned_to` (`assigned_to`),
  ADD KEY `idx_created_by` (`created_by`);

--
-- Indexes for table `asset_categories`
--
ALTER TABLE `asset_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD KEY `idx_parent_id` (`parent_id`);

--
-- Indexes for table `entrance_exit_daily_summary`
--
ALTER TABLE `entrance_exit_daily_summary`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_date_officer` (`date`,`officer_id`),
  ADD KEY `idx_date` (`date`),
  ADD KEY `idx_officer_id` (`officer_id`);

--
-- Indexes for table `entrance_exit_logs`
--
ALTER TABLE `entrance_exit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_asset_number` (`asset_number`),
  ADD KEY `idx_laptop_type` (`laptop_type`),
  ADD KEY `idx_employee_name` (`employee_name`),
  ADD KEY `idx_action` (`action`),
  ADD KEY `idx_timestamp` (`timestamp`),
  ADD KEY `idx_officer_id` (`officer_id`);

--
-- Indexes for table `helpdesk_comments`
--
ALTER TABLE `helpdesk_comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_ticket_id` (`ticket_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Indexes for table `helpdesk_tickets`
--
ALTER TABLE `helpdesk_tickets`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ticket_number` (`ticket_number`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_priority` (`priority`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_created_by` (`created_by`),
  ADD KEY `idx_assigned_to` (`assigned_to`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Indexes for table `locations`
--
ALTER TABLE `locations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD KEY `idx_parent_id` (`parent_id`);

--
-- Indexes for table `logs`
--
ALTER TABLE `logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_action` (`action`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_timestamp` (`timestamp`);

--
-- Indexes for table `maintenance_records`
--
ALTER TABLE `maintenance_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_asset_id` (`asset_id`),
  ADD KEY `idx_performed_by` (`performed_by`),
  ADD KEY `idx_supplier_id` (`supplier_id`),
  ADD KEY `idx_performed_at` (`performed_at`);

--
-- Indexes for table `suppliers`
--
ALTER TABLE `suppliers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD KEY `idx_email` (`email`);

--
-- Indexes for table `system_settings`
--
ALTER TABLE `system_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`);

--
-- Indexes for table `transactions`
--
ALTER TABLE `transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_asset_id` (`asset_id`),
  ADD KEY `idx_action` (`action`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_timestamp` (`timestamp`),
  ADD KEY `idx_asset_number` (`asset_number`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_role` (`role`),
  ADD KEY `idx_is_active` (`is_active`);

--
-- Indexes for table `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `session_token` (`session_token`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_expires_at` (`expires_at`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `assets`
--
ALTER TABLE `assets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `asset_categories`
--
ALTER TABLE `asset_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `entrance_exit_daily_summary`
--
ALTER TABLE `entrance_exit_daily_summary`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `entrance_exit_logs`
--
ALTER TABLE `entrance_exit_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `helpdesk_comments`
--
ALTER TABLE `helpdesk_comments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `helpdesk_tickets`
--
ALTER TABLE `helpdesk_tickets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `locations`
--
ALTER TABLE `locations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `logs`
--
ALTER TABLE `logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `maintenance_records`
--
ALTER TABLE `maintenance_records`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `suppliers`
--
ALTER TABLE `suppliers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `system_settings`
--
ALTER TABLE `system_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `transactions`
--
ALTER TABLE `transactions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `user_sessions`
--
ALTER TABLE `user_sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `assets`
--
ALTER TABLE `assets`
  ADD CONSTRAINT `fk_assets_assigned_to` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_assets_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `asset_categories`
--
ALTER TABLE `asset_categories`
  ADD CONSTRAINT `fk_categories_parent_id` FOREIGN KEY (`parent_id`) REFERENCES `asset_categories` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `entrance_exit_daily_summary`
--
ALTER TABLE `entrance_exit_daily_summary`
  ADD CONSTRAINT `fk_daily_summary_officer` FOREIGN KEY (`officer_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `entrance_exit_logs`
--
ALTER TABLE `entrance_exit_logs`
  ADD CONSTRAINT `fk_entrance_exit_asset` FOREIGN KEY (`asset_number`) REFERENCES `assets` (`asset_number`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_entrance_exit_officer` FOREIGN KEY (`officer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `helpdesk_comments`
--
ALTER TABLE `helpdesk_comments`
  ADD CONSTRAINT `fk_comments_ticket_id` FOREIGN KEY (`ticket_id`) REFERENCES `helpdesk_tickets` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_comments_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `helpdesk_tickets`
--
ALTER TABLE `helpdesk_tickets`
  ADD CONSTRAINT `fk_tickets_assigned_to` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_tickets_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `locations`
--
ALTER TABLE `locations`
  ADD CONSTRAINT `fk_locations_parent_id` FOREIGN KEY (`parent_id`) REFERENCES `locations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `logs`
--
ALTER TABLE `logs`
  ADD CONSTRAINT `fk_logs_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `maintenance_records`
--
ALTER TABLE `maintenance_records`
  ADD CONSTRAINT `fk_maintenance_asset_id` FOREIGN KEY (`asset_id`) REFERENCES `assets` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_maintenance_performed_by` FOREIGN KEY (`performed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_maintenance_supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `transactions`
--
ALTER TABLE `transactions`
  ADD CONSTRAINT `fk_transactions_asset_id` FOREIGN KEY (`asset_id`) REFERENCES `assets` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_transactions_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD CONSTRAINT `fk_sessions_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
