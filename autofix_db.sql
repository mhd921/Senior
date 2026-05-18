-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Apr 27, 2026 at 01:52 PM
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
-- Database: `autofix_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE `admin` (
  `admin_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `answer`
--

CREATE TABLE `answer` (
  `answer_id` int(11) NOT NULL,
  `request_id` int(11) NOT NULL,
  `admin_id` int(11) NOT NULL,
  `status` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `brand`
--

CREATE TABLE `brand` (
  `brand_id` int(11) NOT NULL,
  `brand_name` varchar(100) NOT NULL,
  `country` varchar(100) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `brand`
--

INSERT INTO `brand` (`brand_id`, `brand_name`, `country`, `description`) VALUES
(1, 'BMW', NULL, NULL),
(2, 'Mercedes-Benz', NULL, NULL),
(3, 'Tesla', NULL, NULL),
(4, 'Audi', NULL, NULL),
(5, 'Toyota', NULL, NULL),
(6, 'Chevrolet', NULL, NULL),
(7, 'Lexus', NULL, NULL),
(8, 'Kia', NULL, NULL),
(9, 'Porsche', NULL, NULL),
(10, 'Honda', NULL, NULL),
(11, 'Ford', NULL, NULL),
(12, 'Nissan', NULL, NULL),
(18, 'Dodge', NULL, NULL),
(19, 'Bugatti', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `car`
--

CREATE TABLE `car` (
  `car_id` int(11) NOT NULL,
  `brand_id` int(11) DEFAULT NULL,
  `color_id` int(11) DEFAULT NULL,
  `availability_status` enum('available','rented','sold','reserved') NOT NULL DEFAULT 'available',
  `price` bigint(20) NOT NULL,
  `model` varchar(100) NOT NULL,
  `year` int(11) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `mileage` int(11) DEFAULT NULL,
  `seats` int(11) DEFAULT NULL,
  `transmission` varchar(50) DEFAULT NULL,
  `fuel_type` varchar(50) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `car`
--

INSERT INTO `car` (`car_id`, `brand_id`, `color_id`, `price`, `model`, `year`, `image`, `mileage`, `seats`, `transmission`, `fuel_type`, `description`) VALUES
(11, 2, 3, 45000, 'A45 S AMG 4Matic 2023', 2023, '/images/car/Mercedes-Benz-A45_S_AMG_4Matic-2023%2011.jpg', 3000, 5, 'Automatic', 'Petrol', 'Luxury sedan with performance'),
(13, 2, 2, 48000, 'C-Class_EV-2027', 2023, '/images/car/Mercedes-Benz-C-Class_EV-2027.png%20(2).jpg', 2000, 5, 'Automatic', 'Petrol', 'Elegant luxury sedan'),
(19, 2, 14, 87000, 'CLS53 AMG 2022', 2022, '/images/car/Mercedes-Benz-CLS53_AMG-2022%2011.jpg', 14500, 5, 'Automatic', 'Petrol', 'Mercedes-AMG CLS53 with luxury comfort and performance.'),
(20, 5, 10, 84000, 'Land Cruiser 2024', 2024, '/images/car/Toyota-Land_Cruiser_US-Version-2024-1280-1.jpg', 1200, 7, 'Automatic', 'Petrol', 'Toyota Land Cruiser US Version 2024 with premium SUV comfort, off-road strength, and modern safety features.'),
(21, 5, 2, 31500, 'Corolla Sedan 2023', 2023, '/images/car/Toyota-Corolla_Sedan-2023-1280-1.jpg', 2200, 5, 'Automatic', 'Petrol', 'Toyota Corolla Sedan 2023 with efficient performance, practical comfort, and modern safety features.'),
(23, 5, 5, 48000, 'Tundra 2022', 2022, '/images/car/Toyota-Tundra-2022-1280-1.jpg', 2000, 5, 'Automatic', 'Petrol', NULL),
(24, 3, 16, 42000, 'Robotaxi Concept 2024', 2024, '/images/car/Tesla-Robotaxi_Concept-2024-1280-1.jpg', NULL, 4, 'Automatic', 'Electric', NULL),
(25, 3, 6, 55000, 'Cybertruck Concept 2019', 2019, '/images/car/Tesla-Cybertruck_Concept-2019-1280-1.jpg', NULL, 5, 'Automatic', 'Electric', NULL),
(26, 9, 13, 69000, 'Macan GTS 2026', 2026, '/images/car/Porsche-Macan_GTS-2026-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(27, 9, 7, 185000, '911 GT3 2025', 2025, '/images/car/Porsche-911_GT3-2025-1280-1.jpg', NULL, 2, 'Automatic', 'Petrol', NULL),
(28, 8, 7, 31000, 'XCeed 2023', 2023, '/images/car/Kia-XCeed-2023-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(29, 8, 2, 18500, 'Optima 2016', 2016, '/images/car/Kia-Optima-2016-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(30, 8, 14, 43000, 'EV5 2026', 2026, '/images/car/Kia-EV5-2026-1280-1.jpg', NULL, 5, 'Automatic', 'Electric', NULL),
(31, 12, 2, 29000, 'Sentra 2026', 2026, '/images/car/Nissan-Sentra-2026-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(32, 12, 9, 52000, 'Juke-R Concept 2011', 2011, '/images/car/Nissan-Juke-R_Concept-2011-1280-1.jpg', NULL, 4, 'Automatic', 'Petrol', NULL),
(33, 12, 14, 41000, 'Pulsar Nismo Concept 2014', 2014, '/images/car/Nissan-Pulsar_Nismo_Concept-2014-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(34, 7, 8, 36000, 'LF-Ch Concept 2009', 2009, '/images/car/Lexus-LF-Ch_Concept-2009-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(35, 7, 11, 76000, 'LS 2021', 2021, '/images/car/Lexus-LS-2021-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(36, 4, 6, 47000, 'A7 Sportback 2018', 2018, '/images/car/Audi-A7_Sportback-2018-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(37, 1, 12, 62000, 'X3 M50 xDrive 2025', 2025, '/images/car/BMW-X3_M50_xDrive-2025-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(38, 4, 13, 79000, 'SQ6 Sportback e-tron 2025', 2025, '/images/car/Audi-SQ6_Sportback_e-tron-2025-1.jpg', NULL, 5, 'Automatic', 'Electric', NULL),
(39, 10, 6, 23000, 'Jazz 2023', 2023, '/images/car/Honda-Jazz-2023-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(40, 10, 6, 25500, 'Insight 2019', 2019, '/images/car/Honda-Insight-2019-1280-1.jpg', NULL, 5, 'Automatic', 'Hybrid', NULL),
(41, 10, 12, 34000, 'CR-V 2023', 2023, '/images/car/Honda-CR-V-2023-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(42, 11, 4, 29500, 'Focus Active Wagon 2022', 2022, '/images/car/Ford-Focus_Active_Wagon-2022-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(43, 11, 7, 68000, 'Expedition 2025', 2025, '/images/car/Ford-Expedition-2025-1280-1.jpg', NULL, 7, 'Automatic', 'Petrol', NULL),
(44, 18, 12, 43500, 'Durango 2021', 2021, '/images/car/Dodge-Durango-2021-1280-1.jpg', NULL, 7, 'Automatic', 'Petrol', NULL),
(45, 18, 1, 69000, 'Charger Daytona SRT Concept 2022', 2022, '/images/car/Dodge-Charger_Daytona_SRT_Concept-2022-1.jpg', NULL, 5, 'Automatic', 'Electric', NULL),
(46, 6, 2, 32500, 'Blazer 2019', 2019, '/images/car/Chevrolet-Blazer-2019-1280-1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL),
(47, 19, 7, 1950000, 'Brouillard 2025', 2025, '/images/car/Bugatti-Brouillard-2025-1280%201.jpg', NULL, 2, 'Automatic', 'Petrol', NULL),
(48, 19, 13, 4100000, 'Tourbillon 2026', 2026, '/images/car/Bugatti-Tourbillon-2026-1280-1.jpg', NULL, 2, 'Automatic', 'Petrol', NULL),
(49, 1, 3, 98000, 'M2 M Performance Parts Concept 2018', 2018, '/images/car/BMW-M2_M_Performance_Parts_Concept-2018-12801.jpg', NULL, 4, 'Automatic', 'Petrol', NULL),
(50, 1, 10, 76000, 'i4 Concept 2020', 2020, '/images/car/BMW-i4_Concept-2020-12801.jpg', NULL, 4, 'Automatic', 'Electric', NULL),
(51, 1, 6, 69000, '6 Series Gran Turismo 2021', 2021, '/images/car/BMW-6-Series_Gran_Turismo-2021-HD1.jpg', NULL, 5, 'Automatic', 'Petrol', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `car_images`
--

CREATE TABLE `car_images` (
  `image_id` int(11) NOT NULL,
  `car_id` int(11) NOT NULL,
  `image_url` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `car_images`
--

INSERT INTO `car_images` (`image_id`, `car_id`, `image_url`) VALUES
(19, 11, '/images/car/Mercedes-Benz-A45_S_AMG_4Matic-2023%2011.jpg'),
(20, 11, '/images/car/Mercedes-Benz-A45_S_AMG_4Matic-2023-HD-91903ff81c3d894fefa0fc0917ef6088c28554649.jpg'),
(21, 11, '/images/car/Mercedes-Benz-A45_S_AMG_4Matic-2023-Interior.6fba58ac.jpg'),
(22, 11, '/images/car/Mercedes-Benz-A45_S_AMG_4Matic-2023-Rear_Three-Quarter.6fba58ac.jpg'),
(28, 13, '/images/car/Mercedes-Benz-C-Class_EV-2027.png%20(2).jpg'),
(29, 13, '/images/car/Mercedes-Benz-C-Class_EV-2027-HD-4c03172d1c3d642a1322a7a26abd73caef630d63d.jpg'),
(30, 13, '/images/car/Mercedes-Benz-C-Class_EV-2027-Interior.e7a269d0.jpg'),
(31, 13, '/images/car/Mercedes-Benz-C-Class_EV-2027-Rear.e7a269d0.jpg'),
(32, 13, '/images/car/Mercedes-Benz-C-Class_EV-2027.png.jpg'),
(33, 19, '/images/car/Mercedes-Benz-CLS53_AMG-2022%2011.jpg'),
(34, 19, '/images/car/Mercedes-Benz-CLS53_AMG-2022-HD-45bbba701c3db9c83addfaf8e5970315c414ae645.jpg'),
(35, 19, '/images/car/Mercedes-Benz-CLS53_AMG-2022-HD-5a81bc441c3d4a4a7e874b9cebfcc43e994c83646.jpg'),
(36, 19, '/images/car/Mercedes-Benz-CLS53_AMG-2022-HD-b21ca8461c3d9e437812961864046458e4bf94646.jpg'),
(37, 19, '/images/car/Mercedes-Benz-CLS53_AMG-2022-HD-bb65dd391c3da8b05db10eddf3a6255d9920df646.jpg'),
(38, 20, '/images/car/Toyota-Land_Cruiser_US-Version-2024-1280-1.jpg'),
(39, 20, '/images/car/Toyota-Land_Cruiser_US-Version-2024-1280-a0ff13dde5a080a0b194872338f111750a.jpg'),
(40, 20, '/images/car/Toyota-Land_Cruiser_US-Version-2024-1280-bb0290df1ee4d6aaaca0e88a993b3c351d.jpg'),
(41, 20, '/images/car/Toyota-Land_Cruiser_US-Version-2024-1280-d0f1139422ce2d78aeb0228c0626e062d8.jpg'),
(42, 21, '/images/car/Toyota-Corolla_Sedan-2023-1280-1.jpg'),
(43, 21, '/images/car/Toyota-Corolla_Sedan-2023-1280-1b6dfe0138949b74b80ec039014959220a.jpg'),
(44, 21, '/images/car/Toyota-Corolla_Sedan-2023-1280-5a9222a958e3b468a8384cc2f0cf1ab4e6.jpg'),
(45, 21, '/images/car/Toyota-Corolla_Sedan-2023-1280-5e0139f7b09b6a1290b70f383020e2b7a6.jpg'),
(46, 21, '/images/car/Toyota-Corolla_Sedan-2023-1280-8f606f0ae5421ae2f2e1082f0010c2cc09.jpg'),
(52, 23, '/images/car/Toyota-Tundra-2022-1280-1.jpg'),
(53, 23, '/images/car/Toyota-Tundra-2022-1280-055d32b192c070eb0c92e242830511328d.jpg'),
(54, 23, '/images/car/Toyota-Tundra-2022-1280-17506e0cb6ce8970d72fcc96a69ade11f4.jpg'),
(55, 23, '/images/car/Toyota-Tundra-2022-1280-47dc94d968839c720082be86f43f5045b5.jpg'),
(56, 23, '/images/car/Toyota-Tundra-2022-1280-b63407c99462de99c680ec8456a3e71aab.jpg'),
(57, 23, '/images/car/Toyota-Tundra-2022-1280-ec96b2787b32984f97c4aae96202a0fffa.jpg'),
(58, 24, '/images/car/Tesla-Robotaxi_Concept-2024-1280-1.jpg'),
(59, 24, '/images/car/Tesla-Robotaxi_Concept-2024-1280-34ee189d7046040c6c47159f5109ab8874.jpg'),
(60, 24, '/images/car/Tesla-Robotaxi_Concept-2024-1280-3efcdce75e7af91fd57a6abd017761b148.jpg'),
(61, 24, '/images/car/Tesla-Robotaxi_Concept-2024-1280-4b3572fb4bff19bf10d208d5e1ecf50e3e.jpg'),
(62, 24, '/images/car/Tesla-Robotaxi_Concept-2024-1280-66a9a0a53824f13ba2a88fd2e1f2333aaf.jpg'),
(63, 25, '/images/car/Tesla-Cybertruck_Concept-2019-1280-1.jpg'),
(64, 25, '/images/car/Tesla-Cybertruck_Concept-2019-1280-06ea4179757ca01e8c16a864911aad80c1.jpg'),
(65, 25, '/images/car/Tesla-Cybertruck_Concept-2019-1280-0c51f4af4d723a5e35dadfbbf1d7de0d56.jpg'),
(66, 25, '/images/car/Tesla-Cybertruck_Concept-2019-1280-d69604d7e026a5370d52d246204afc8321.jpg'),
(67, 25, '/images/car/Tesla-Cybertruck_Concept-2019-1280-dbf69588a3ac9d2e4f0a6cc2f0e82f13ff.jpg'),
(68, 26, '/images/car/Porsche-Macan_GTS-2026-1280-1.jpg'),
(69, 26, '/images/car/Porsche-Macan_GTS-2026-1280-0c843c843f72bbe5416c25a9c4cc9f84fc.jpg'),
(70, 26, '/images/car/Porsche-Macan_GTS-2026-1280-155139084b415aa4f8473627439d97b25a.jpg'),
(71, 26, '/images/car/Porsche-Macan_GTS-2026-1280-288a992f1aea1e02fb0066fc8093dbc436.jpg'),
(72, 26, '/images/car/Porsche-Macan_GTS-2026-1280-b30a4d3cb6e0854166659f84346ac28d02.jpg'),
(73, 27, '/images/car/Porsche-911_GT3-2025-1280-1.jpg'),
(74, 27, '/images/car/Porsche-911_GT3-2025-1280-062f61494ff018bb797129ab86e1426303.jpg'),
(75, 27, '/images/car/Porsche-911_GT3-2025-1280-2981de048078b26fb1d5737294c4a82789.jpg'),
(76, 27, '/images/car/Porsche-911_GT3-2025-1280-37cd1b7465fc0b2764b52a0d15fffb93e7.jpg'),
(77, 27, '/images/car/Porsche-911_GT3-2025-1280-cfd5cbeed1948f17da413cab57451fbaf5.jpg'),
(78, 28, '/images/car/Kia-XCeed-2023-1280-1.jpg'),
(79, 28, '/images/car/Kia-XCeed-2023-1280-0e4a5feaf2fff9de69e9da2ce3652e8bbc.jpg'),
(80, 28, '/images/car/Kia-XCeed-2023-1280-0fa20c2f19a307cd636bc95436633af9ee.jpg'),
(81, 28, '/images/car/Kia-XCeed-2023-1280-1bedaabfc6eefc8a4e26f64b6a83812076.jpg'),
(82, 28, '/images/car/Kia-XCeed-2023-1280-7ee316a6fcdae111b0930a6e944224c708.jpg'),
(83, 29, '/images/car/Kia-Optima-2016-1280-1.jpg'),
(84, 29, '/images/car/Kia-Optima-2016-1280-7f598d14517c890a9da79d1c9695acc6bf.jpg'),
(85, 29, '/images/car/Kia-Optima-2016-1280-8b2c335c746abbd09fbafe4123b20afa6a.jpg'),
(86, 29, '/images/car/Kia-Optima-2016-1280-b0b80958bc8557d69eebd3291416a85b6f.jpg'),
(87, 29, '/images/car/Kia-Optima-2016-1280-cc68833844d962b32ad984fce4faf91d0d.jpg'),
(88, 30, '/images/car/Kia-EV5-2026-1280-1.jpg'),
(89, 30, '/images/car/Kia-EV5-2026-1280-213c88cea9b87fdd7c59e1be20b26a3db0.jpg'),
(90, 30, '/images/car/Kia-EV5-2026-1280-65843ec47b26e13b6d92ce7a106db7e062.jpg'),
(91, 30, '/images/car/Kia-EV5-2026-1280-925ea13d5fdaf37ebbffa9d1302603a4f6.jpg'),
(92, 30, '/images/car/Kia-EV5-2026-1280-cd6c2f502587ff4dbbd450ab91f0e49c5f.jpg'),
(93, 31, '/images/car/Nissan-Sentra-2026-1280-1.jpg'),
(94, 31, '/images/car/Nissan-Sentra-2026-1280-568d3d30fc217a259da8caf73059bf5c00.jpg'),
(95, 31, '/images/car/Nissan-Sentra-2026-1280-97138f85379f449728a1a08c82c81a9807.jpg'),
(96, 31, '/images/car/Nissan-Sentra-2026-1280-e9044b2363be952479afcb8960007648fb.jpg'),
(97, 31, '/images/car/Nissan-Sentra-2026-1280-eef68828528e672c9f4eda4101c3933041.jpg'),
(98, 32, '/images/car/Nissan-Juke-R_Concept-2011-1280-1.jpg'),
(99, 32, '/images/car/Nissan-Juke-R_Concept-2011-1280-45d2b58543f3de06e1d88f37034ce58fcc.jpg'),
(100, 32, '/images/car/Nissan-Juke-R_Concept-2011-1280-66f436e856d979be6238af09837eeae65b.jpg'),
(101, 32, '/images/car/Nissan-Juke-R_Concept-2011-1280-6a6579706442101203fdbadbc3a340a078.jpg'),
(102, 32, '/images/car/Nissan-Juke-R_Concept-2011-1280-ad51f43974f599515d6cb6ae13d69ba49c.jpg'),
(103, 33, '/images/car/Nissan-Pulsar_Nismo_Concept-2014-1280-1.jpg'),
(104, 33, '/images/car/Nissan-Pulsar_Nismo_Concept-2014-1280-4b1235c7961c12a5e97b75e920db0a5fb9.jpg'),
(105, 33, '/images/car/Nissan-Pulsar_Nismo_Concept-2014-1280-b1ad41a24cd73ad3de2ba569004cf7541d.jpg'),
(106, 33, '/images/car/Nissan-Pulsar_Nismo_Concept-2014-1280-c0bf00c2d177fde352b586cc9099ea7fdb.jpg'),
(107, 33, '/images/car/Nissan-Pulsar_Nismo_Concept-2014-1280-c59c7f6d7d0f374a7bbe305a50149f64f2.jpg'),
(108, 34, '/images/car/Lexus-LF-Ch_Concept-2009-1280-1.jpg'),
(109, 34, '/images/car/Lexus-LF-Ch_Concept-2009-1280-2d8ce7ab85c82450f31424ed80d76fc30d.jpg'),
(110, 34, '/images/car/Lexus-LF-Ch_Concept-2009-1280-3c36f0d2aab8cbe5dfa49c14c0621b1c22.jpg'),
(111, 34, '/images/car/Lexus-LF-Ch_Concept-2009-1280-66297ccecd8764beb3061ee9f0d644a624.jpg'),
(112, 34, '/images/car/Lexus-LF-Ch_Concept-2009-1280-e00f9cb357a5ef422c390c6450c021403b.jpg'),
(113, 35, '/images/car/Lexus-LS-2021-1280-1.jpg'),
(114, 35, '/images/car/Lexus-LS-2021-1280-1da1f435b947b9c66ef89e96d1fe333ece.jpg'),
(115, 35, '/images/car/Lexus-LS-2021-1280-39bfa6beef2f0217846808030076a887bf.jpg'),
(116, 35, '/images/car/Lexus-LS-2021-1280-bef0f246f3a582329e3943df4485d0306e.jpg'),
(117, 35, '/images/car/Lexus-LS-2021-1280-fc817efe1f0426520df56ffe62cba0ae38.jpg'),
(118, 36, '/images/car/Audi-A7_Sportback-2018-1280-1.jpg'),
(119, 36, '/images/car/Audi-A7_Sportback-2018-1280-170e0b0d96408cf701848354c4dd391d90.jpg'),
(120, 36, '/images/car/Audi-A7_Sportback-2018-1280-1a3e6b66727ba07d890b91e894ce019090.jpg'),
(121, 36, '/images/car/Audi-A7_Sportback-2018-1280-25cbc529d5384f55c09a6b6c236f19ba3e.jpg'),
(122, 36, '/images/car/Audi-A7_Sportback-2018-1280-d138783265c1d0526158af6d24ccc08a49.jpg'),
(123, 37, '/images/car/BMW-X3_M50_xDrive-2025-1280-1.jpg'),
(124, 37, '/images/car/BMW-X3_M50_xDrive-2025-1280-0cfc4348a4bf1f621f534653993febb391.jpg'),
(125, 37, '/images/car/BMW-X3_M50_xDrive-2025-1280-8c7016f98ad6a6a059c4fc52ecd44841b0.jpg'),
(126, 37, '/images/car/BMW-X3_M50_xDrive-2025-1280-cceebdd26ee49483cfb3498938f0b8a393.jpg'),
(127, 37, '/images/car/BMW-X3_M50_xDrive-2025-1280-f875d1f3f6d81d25a4fe1410890a166389.jpg'),
(128, 38, '/images/car/Audi-SQ6_Sportback_e-tron-2025-1.jpg'),
(129, 38, '/images/car/Audi-SQ6_Sportback_e-tron-2025-1280-602fde7b162f9e0ed77f2a1de114e533b5.jpg'),
(130, 38, '/images/car/Audi-SQ6_Sportback_e-tron-2025-1280-62cf505247dceac3dbf1ff850134988efe.jpg'),
(131, 38, '/images/car/Audi-SQ6_Sportback_e-tron-2025-1280-a8bb80347a2b8bbe0df030400044955e89.jpg'),
(132, 38, '/images/car/Audi-SQ6_Sportback_e-tron-2025-1280-b66721e8391e99926329787be1a00265a9.jpg'),
(133, 39, '/images/car/Honda-Jazz-2023-1280-1.jpg'),
(134, 39, '/images/car/Honda-Jazz-2023-1280-0dface4e4b53f91dad8f76e8f0b83266e9.jpg'),
(135, 39, '/images/car/Honda-Jazz-2023-1280-942bdb4c7b5a949bdfc56bf4a0b645ee36.jpg'),
(136, 39, '/images/car/Honda-Jazz-2023-1280-a2908a988e7c759ae063c2155001cfb446.jpg'),
(137, 39, '/images/car/Honda-Jazz-2023-1280-e9be06cc6b09da0747f530d6c0b35f794a.jpg'),
(138, 40, '/images/car/Honda-Insight-2019-1280-1.jpg'),
(139, 40, '/images/car/Honda-Insight-2019-1280-00761b28055f938eceaad61fd5cf4d08a6.jpg'),
(140, 40, '/images/car/Honda-Insight-2019-1280-5eea52a932af138846f7c12c34b0334568.jpg'),
(141, 40, '/images/car/Honda-Insight-2019-1280-8da0fe749f8d290d1e199725b75c8acd93.jpg'),
(142, 40, '/images/car/Honda-Insight-2019-1280-eb9cf6bbe089d391b0606051b378318522.jpg'),
(143, 41, '/images/car/Honda-CR-V-2023-1280-1.jpg'),
(144, 41, '/images/car/Honda-CR-V-2023-1280-488870d2e611feb7bf66046060200f58dd.jpg'),
(145, 41, '/images/car/Honda-CR-V-2023-1280-8b69cc7cc0cda1f30529d57f6205f6f90a.jpg'),
(146, 41, '/images/car/Honda-CR-V-2023-1280-bc029780f9a568660f5c7cafa184e25144.jpg'),
(147, 42, '/images/car/Ford-Focus_Active_Wagon-2022-1280-1.jpg'),
(148, 42, '/images/car/Ford-Focus_Active_Wagon-2022-1280-12a0010aa6353d41120a0bb51082b4fb4d.jpg'),
(149, 42, '/images/car/Ford-Focus_Active_Wagon-2022-1280-361b64da700a66356dd479eff0281d239c.jpg'),
(150, 42, '/images/car/Ford-Focus_Active_Wagon-2022-1280-7b920608d3ee4310985d426ae06fb3cbf6.jpg'),
(151, 42, '/images/car/Ford-Focus_Active_Wagon-2022-1280-96010621b031ec1064612ced30269d35bc.jpg'),
(152, 43, '/images/car/Ford-Expedition-2025-1280-1.jpg'),
(153, 43, '/images/car/Ford-Expedition-2025-1280-28be20f5dca25601267dde6c41d2145046.jpg'),
(154, 43, '/images/car/Ford-Expedition-2025-1280-80250b5a255c27e3ef56a644c32371777d.jpg'),
(155, 43, '/images/car/Ford-Expedition-2025-1280-df1bfcbf0ff237769c4ffb4892fd7cdb81.jpg'),
(156, 43, '/images/car/Ford-Expedition-2025-1280-e9d9b0466f9d62006470af8f010f611e07.jpg'),
(157, 44, '/images/car/Dodge-Durango-2021-1280-1.jpg'),
(158, 44, '/images/car/Dodge-Durango-2021-1280-0e0ed324ffa54c47565b3a90f22303d100.jpg'),
(159, 44, '/images/car/Dodge-Durango-2021-1280-506d73ee63d5472a36df3c65a25efddd6e.jpg'),
(160, 44, '/images/car/Dodge-Durango-2021-1280-7efcc5282d6f624e67ef3a7b22d49c4564.jpg'),
(161, 44, '/images/car/Dodge-Durango-2021-1280-afdfe1773cd460f0ee7fc9aea1a23cbf76.jpg'),
(162, 45, '/images/car/Dodge-Charger_Daytona_SRT_Concept-2022-1.jpg'),
(163, 45, '/images/car/Dodge-Charger_Daytona_SRT_Concept-2022-1280-2251773ee8c6dbc3f683337f80b46af699.jpg'),
(164, 45, '/images/car/Dodge-Charger_Daytona_SRT_Concept-2022-1280-7b4a2a4e9cd81758a67b651f8018fcbd1a.jpg'),
(165, 45, '/images/car/Dodge-Charger_Daytona_SRT_Concept-2022-1280-b4784210dd44f41d848e5bd97071d9aa72.jpg'),
(166, 45, '/images/car/Dodge-Charger_Daytona_SRT_Concept-2022-1280-f2dd3e4819339eb97a149cc3710b65e4dd.jpg'),
(167, 46, '/images/car/Chevrolet-Blazer-2019-1280-1.jpg'),
(168, 46, '/images/car/Chevrolet-Blazer-2019-1280-1f4636b353c11a454012dfe1618beabddc.jpg'),
(169, 46, '/images/car/Chevrolet-Blazer-2019-1280-94520c1790d24dbb0dd3c653f130753d04.jpg'),
(170, 46, '/images/car/Chevrolet-Blazer-2019-1280-9ee4dc3afddd17dc3df89909107be2a3f1.jpg'),
(171, 46, '/images/car/Chevrolet-Blazer-2019-1280-bc8cf209f7a4e164732313b0e1dadede88.jpg'),
(172, 47, '/images/car/Bugatti-Brouillard-2025-1280%201.jpg'),
(173, 47, '/images/car/Bugatti-Brouillard-2025-1280-40490700ef1f036ad2a50312d0aae1894f.jpg'),
(174, 47, '/images/car/Bugatti-Brouillard-2025-1280-56b2115ed99548704ddaab0ee0d49fee79.jpg'),
(175, 47, '/images/car/Bugatti-Brouillard-2025-1280-82ffe6a75a69641f64051515602f935479.jpg'),
(176, 47, '/images/car/Bugatti-Brouillard-2025-1280-ea7e8b36b247917d02211790406904bc64.jpg'),
(177, 48, '/images/car/Bugatti-Tourbillon-2026-1280-1.jpg'),
(178, 48, '/images/car/Bugatti-Tourbillon-2026-1280-2c38d09b6eaaba1ac8d20305147d8b1260.jpg'),
(179, 48, '/images/car/Bugatti-Tourbillon-2026-1280-4c79e102198dfce8e914b793b45ef25124.jpg'),
(180, 48, '/images/car/Bugatti-Tourbillon-2026-1280-7dfbba9f88f3587d83155ccaa55cf7ad6f.jpg'),
(181, 48, '/images/car/Bugatti-Tourbillon-2026-1280-a73a867ddd39e148081faaa3446dfeb8e2.jpg'),
(182, 49, '/images/car/BMW-M2_M_Performance_Parts_Concept-2018-12801.jpg'),
(183, 49, '/images/car/BMW-M2_M_Performance_Parts_Concept-2018-1280-75f11e4ca9ec6602482ef234402a1d00d2.jpg'),
(184, 49, '/images/car/BMW-M2_M_Performance_Parts_Concept-2018-1280-76b6ee4771628129308e8e948015a201fc.jpg'),
(185, 49, '/images/car/BMW-M2_M_Performance_Parts_Concept-2018-1280-90392aaff01fa636912ee5f4b0565e8222.jpg'),
(186, 49, '/images/car/BMW-M2_M_Performance_Parts_Concept-2018-1280-9461dca72889213a9f7862e6715142b83a.jpg'),
(187, 50, '/images/car/BMW-i4_Concept-2020-12801.jpg'),
(188, 50, '/images/car/BMW-i4_Concept-2020-1280-5d649c8b4311faac3472b5e1d130509bdc.jpg'),
(189, 50, '/images/car/BMW-i4_Concept-2020-1280-9297a330b9600dcdf14d42a791f29712f3.jpg'),
(190, 50, '/images/car/BMW-i4_Concept-2020-1280-a2713a10a1be213d5f6cab8d71f35cfe75.jpg'),
(191, 50, '/images/car/BMW-i4_Concept-2020-1280-c154edd3a01039c7bacdd860c07dc944e9.jpg'),
(192, 51, '/images/car/BMW-6-Series_Gran_Turismo-2021-HD1.jpg'),
(193, 51, '/images/car/BMW-6-Series_Gran_Turismo-2021-1280-312256a94532de4e7672bee186765a81fc.jpg'),
(194, 51, '/images/car/BMW-6-Series_Gran_Turismo-2021-1280-5ae80ff322add664bf2c7f0cf34ace444d.jpg'),
(195, 51, '/images/car/BMW-6-Series_Gran_Turismo-2021-1280-707153af3dbc4e02dcfdeb14430212c5b4.jpg'),
(196, 51, '/images/car/BMW-6-Series_Gran_Turismo-2021-1280-eaa33e35a83afd3459728a64f3d7c18421.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `car_sales`
--

CREATE TABLE `car_sales` (
  `sale_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `car_id` int(11) NOT NULL,
  `sale_price` decimal(10,2) DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT NULL,
  `sale_date` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `car_sales`
--

INSERT INTO `car_sales` (`sale_id`, `customer_id`, `car_id`, `sale_price`, `payment_method`, `sale_date`) VALUES
(4, 2, 13, 48000.00, 'Bank Transfer', '2026-04-21'),
(5, 2, 13, 48000.00, 'Bank Transfer', '2026-04-21');

-- --------------------------------------------------------

--
-- Table structure for table `color`
--

CREATE TABLE `color` (
  `color_id` int(11) NOT NULL,
  `color_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `color`
--

INSERT INTO `color` (`color_id`, `color_name`) VALUES
(1, 'Black'),
(2, 'White'),
(3, 'Gray'),
(4, 'Blue'),
(5, 'Red'),
(6, 'Silver'),
(7, 'Green'),
(8, 'Yellow'),
(9, 'Black'),
(10, 'bronze'),
(11, 'Silver'),
(12, 'Red'),
(13, 'Blue'),
(14, 'Gray'),
(16, 'gold');

-- --------------------------------------------------------

--
-- Table structure for table `customer`
--

CREATE TABLE `customer` (
  `customer_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customer`
--

INSERT INTO `customer` (`customer_id`, `full_name`, `email`, `password`, `phone`, `address`) VALUES
(2, 'Mouhamad ', '92230454@students.liu.edu.lb', '$2b$10$CPQIzz/P98FN6mjUpW7MfOMsXkcdHxDTe5uSbzec26YnW5ylbV6Qi', '7123421', 'Akroum'),
(3, 'Login Test', 'login_test@example.com', '$2b$10$nUoHIZnljbrZqaeprrSh/OH57RNRUtoI1lD34QITvn1076vQCVpdK', '111222333', 'Test Street'),
(4, 'mhmd', 'ahmadalhajj814@gmail.com', '$2b$10$RR2qk7j5D5cXhCAX6lbgfe6rMRjt75YRxwnqJu4jbCxfVIpIv3LJS', '03232366', 'Akroum'),
(5, 'Test User', 'test63872@example.com', '$2b$10$5P0hWMaYQBqAzg0O/sLU/uXBN82muPQLbpdaBxLh0yhfdEZeBs/py', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `customer_payment_info`
--

CREATE TABLE `customer_payment_info` (
  `payment_info_id` int(11) NOT NULL,
  `personal_info_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `car_id` int(11) NOT NULL,
  `payment_method` varchar(50) NOT NULL,
  `card_name` varchar(120) DEFAULT NULL,
  `card_last4` varchar(4) DEFAULT NULL,
  `expiry` varchar(5) DEFAULT NULL,
  `bank_name` varchar(120) DEFAULT NULL,
  `transfer_reference` varchar(120) DEFAULT NULL,
  `billing_address` varchar(255) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `payment_status` varchar(30) NOT NULL DEFAULT 'completed',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customer_payment_info`
--

INSERT INTO `customer_payment_info` (`payment_info_id`, `personal_info_id`, `customer_id`, `car_id`, `payment_method`, `card_name`, `card_last4`, `expiry`, `bank_name`, `transfer_reference`, `billing_address`, `amount`, `payment_status`, `created_at`) VALUES
(7, 7, 2, 13, 'Bank Transfer', NULL, NULL, NULL, 'Bybloss', '22', 'Quoubayat', 48000.00, 'completed', '2026-04-21 07:11:53'),
(8, 8, 2, 13, 'Bank Transfer', NULL, NULL, NULL, 'byblos', 'akroum', 'uoubayat', 48000.00, 'completed', '2026-04-21 14:40:43');

-- --------------------------------------------------------

--
-- Table structure for table `customer_personal_info`
--

CREATE TABLE `customer_personal_info` (
  `personal_info_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(191) NOT NULL,
  `phone` varchar(50) NOT NULL,
  `national_id` varchar(100) DEFAULT NULL,
  `address` varchar(255) NOT NULL,
  `city` varchar(100) NOT NULL,
  `country` varchar(100) NOT NULL,
  `zip_code` varchar(30) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customer_personal_info`
--

INSERT INTO `customer_personal_info` (`personal_info_id`, `customer_id`, `first_name`, `last_name`, `email`, `phone`, `national_id`, `address`, `city`, `country`, `zip_code`, `notes`, `created_at`) VALUES
(1, 2, 'Test', 'Buyer', 'testbuyer@example.com', '12345678', 'A123456', '123 Main St', 'Beirut', 'Lebanon', '1001', 'test order', '2026-04-19 15:00:48'),
(2, 3, 'Checkout', 'Tester', 'checkout_tester@example.com', '111222333', 'A1234567', 'Test Street 123', 'Test City', 'Test Country', '1000', 'Automated save test', '2026-04-19 15:28:50'),
(3, 2, 'Mohmad', 'EL HAJ', '92230454@students.liu.edu.lb', '03232323', '1203020', 'El Haj', 'aakar', 'Lebanon', '0000', NULL, '2026-04-19 15:34:54'),
(4, 3, 'Purchased', 'Customer', 'purchased_customer@example.com', '555111222', 'Z9999', 'Purchase Street 1', 'Purchase City', 'Purchase Country', '2000', 'Purchase history test', '2026-04-19 15:49:44'),
(5, 3, 'Purchased', 'Customer', 'purchased_customer@example.com', '555111222', 'Z9999', 'Purchase Street 1', 'Purchase City', 'Purchase Country', '2000', 'Purchase history test', '2026-04-19 15:51:59'),
(6, 2, 'ali', 'zein', '92230454@students.liu.edu.lb', '03232323', '`231', 'a', 'adfa', 'adf', '123', NULL, '2026-04-19 15:54:44'),
(7, 2, 'md', 'dd', '92230454@students.liu.edu.lb', '03232323', '122', 'Akkar', 'Akroum', 'Lebanon', '1234', NULL, '2026-04-21 07:11:53'),
(8, 2, 'rami', 'daher', 'abdismail219@gmail.com', '71946912', '11', 'Akroum', 'kkar', 'Lebanon', '12345', NULL, '2026-04-21 14:40:43');

-- --------------------------------------------------------

--
-- Table structure for table `document`
--

CREATE TABLE `document` (
  `document_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `doc_type` varchar(100) DEFAULT NULL,
  `upload_date` date DEFAULT NULL,
  `file_path` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `insurance`
--

CREATE TABLE `insurance` (
  `insurance_id` int(11) NOT NULL,
  `insurance_type` varchar(100) NOT NULL,
  `coverage_details` varchar(255) DEFAULT NULL,
  `insurance_price` decimal(10,2) DEFAULT NULL,
  `duration` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `insurance`
--

INSERT INTO `insurance` (`insurance_id`, `insurance_type`, `coverage_details`, `insurance_price`, `duration`) VALUES
(1, 'Basic Protection', 'Collision Damage Waiver, Third-party liability up to , 24/7 roadside assistance, Fire & theft cover', 9.00, 365),
(2, 'Standard Cover', 'Everything in Basic + Windscreen & tyre damage, Personal accident cover up to , Reduced liability excess', 18.00, 365),
(3, 'Premium Shield', 'Full excess waiver, Personal belongings up to , Medical expenses up to , Multi-driver, Fuel mismatch cover', 29.00, 365);

-- --------------------------------------------------------

--
-- Table structure for table `insurance_request`
--

CREATE TABLE `insurance_request` (
  `request_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `insurance_id` int(11) NOT NULL,
  `car_id` int(11) NOT NULL,
  `request_status` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `insurance_request_document`
--

CREATE TABLE `insurance_request_document` (
  `request_id` int(11) NOT NULL,
  `document_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `logs`
--

CREATE TABLE `logs` (
  `log_id` int(11) NOT NULL,
  `activity` varchar(255) NOT NULL,
  `staff_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `rental_booking`
--

CREATE TABLE `rental_booking` (
  `rental_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `car_id` int(11) NOT NULL,
  `insurance_id` int(11) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `total_price` decimal(10,2) DEFAULT NULL,
  `deposit_amount` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `rental_booking`
--

INSERT INTO `rental_booking` (`rental_id`, `customer_id`, `car_id`, `insurance_id`, `start_date`, `end_date`, `total_price`, `deposit_amount`) VALUES
(4, 2, 13, NULL, '2026-04-20', '2026-04-29', 1200.00, 240.00);

-- --------------------------------------------------------

--
-- Table structure for table `review`
--

CREATE TABLE `review` (
  `review_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `car_id` int(11) NOT NULL,
  `rating` int(11) DEFAULT NULL,
  `comment` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
CREATE TABLE `service_catalog` (
  `catalog_id` int(11) NOT NULL AUTO_INCREMENT,
  `service_key` varchar(50) NOT NULL,
  `service_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`catalog_id`),
  UNIQUE KEY `service_key` (`service_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `service_catalog` (`service_key`, `service_name`, `description`, `price`) VALUES
('oil-change',         'Oil Change',         'Fresh oil and filter replacement for smoother performance.', 49.00),
('brake-service',      'Brake Service',       'Brake pads inspection and brake system safety check.', 89.00),
('battery-check',      'Battery Check',       'Battery health and charging-system check.', 39.00),
('engine-diagnostics', 'Engine Diagnostics',  'Scan and diagnosis for warning lights and performance issues.', 99.00),
('tire-rotation',      'Tire Rotation',       'Balanced rotation to improve tire lifespan and handling.', 45.00),
('full-inspection',    'Full Inspection',     'Complete multi-point safety and performance inspection.', 129.00),
('ac-service',         'AC Service',          'Cooling efficiency check and AC system servicing.', 75.00),
('transmission-check', 'Transmission Check',  'Transmission behavior, fluid level, and shift diagnostics.', 119.00);

-- --------------------------------------------------------

--
-- Table structure for table `service`
--

CREATE TABLE `service` (
  `service_id` int(11) NOT NULL,
  `staff_id` int(11) DEFAULT NULL,
  `car_id` int(11) DEFAULT NULL,
  `booking_id` int(11) DEFAULT NULL,
  `service_type` varchar(100) DEFAULT NULL,
  `service_date` date DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `service_booking`
--

CREATE TABLE `service_booking` (
  `booking_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `car_id` int(11) DEFAULT NULL,
  `booking_date` date DEFAULT NULL,
  `booking_time` time DEFAULT NULL,
  `booking_status` varchar(50) DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `vehicle_type` varchar(50) DEFAULT NULL,
  `service_type` varchar(100) DEFAULT NULL,
  `external_brand` varchar(100) DEFAULT NULL,
  `external_model` varchar(100) DEFAULT NULL,
  `external_year` int(11) DEFAULT NULL,
  `external_color` varchar(100) DEFAULT NULL,
  `plate_number` varchar(50) DEFAULT NULL,
  `external_car_image_path` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `specialization`
--

CREATE TABLE `specialization` (
  `specialization_id` int(11) NOT NULL,
  `specialization_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `staff`
--

CREATE TABLE `staff` (
  `staff_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `specialization_id` int(11) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`admin_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `answer`
--
ALTER TABLE `answer`
  ADD PRIMARY KEY (`answer_id`),
  ADD KEY `request_id` (`request_id`),
  ADD KEY `admin_id` (`admin_id`);

--
-- Indexes for table `brand`
--
ALTER TABLE `brand`
  ADD PRIMARY KEY (`brand_id`);

--
-- Indexes for table `car`
--
ALTER TABLE `car`
  ADD PRIMARY KEY (`car_id`),
  ADD KEY `brand_id` (`brand_id`),
  ADD KEY `color_id` (`color_id`);

--
-- Indexes for table `car_images`
--
ALTER TABLE `car_images`
  ADD PRIMARY KEY (`image_id`),
  ADD KEY `car_id` (`car_id`);

--
-- Indexes for table `car_sales`
--
ALTER TABLE `car_sales`
  ADD PRIMARY KEY (`sale_id`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `car_id` (`car_id`);

--
-- Indexes for table `color`
--
ALTER TABLE `color`
  ADD PRIMARY KEY (`color_id`);

--
-- Indexes for table `customer`
--
ALTER TABLE `customer`
  ADD PRIMARY KEY (`customer_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `customer_payment_info`
--
ALTER TABLE `customer_payment_info`
  ADD PRIMARY KEY (`payment_info_id`),
  ADD KEY `fk_payment_personal` (`personal_info_id`),
  ADD KEY `fk_payment_customer` (`customer_id`),
  ADD KEY `fk_payment_car` (`car_id`);

--
-- Indexes for table `customer_personal_info`
--
ALTER TABLE `customer_personal_info`
  ADD PRIMARY KEY (`personal_info_id`),
  ADD KEY `fk_personal_customer` (`customer_id`);

--
-- Indexes for table `document`
--
ALTER TABLE `document`
  ADD PRIMARY KEY (`document_id`),
  ADD KEY `customer_id` (`customer_id`);

--
-- Indexes for table `insurance`
--
ALTER TABLE `insurance`
  ADD PRIMARY KEY (`insurance_id`);

--
-- Indexes for table `insurance_request`
--
ALTER TABLE `insurance_request`
  ADD PRIMARY KEY (`request_id`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `insurance_id` (`insurance_id`),
  ADD KEY `car_id` (`car_id`);

--
-- Indexes for table `insurance_request_document`
--
ALTER TABLE `insurance_request_document`
  ADD PRIMARY KEY (`request_id`,`document_id`),
  ADD KEY `document_id` (`document_id`);

--
-- Indexes for table `logs`
--
ALTER TABLE `logs`
  ADD PRIMARY KEY (`log_id`),
  ADD KEY `staff_id` (`staff_id`);

--
-- Indexes for table `rental_booking`
--
ALTER TABLE `rental_booking`
  ADD PRIMARY KEY (`rental_id`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `car_id` (`car_id`),
  ADD KEY `insurance_id` (`insurance_id`);

--
-- Indexes for table `review`
--
ALTER TABLE `review`
  ADD PRIMARY KEY (`review_id`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `car_id` (`car_id`);

--
-- Indexes for table `service`
--
ALTER TABLE `service`
  ADD PRIMARY KEY (`service_id`),
  ADD KEY `staff_id` (`staff_id`),
  ADD KEY `car_id` (`car_id`),
  ADD KEY `booking_id` (`booking_id`);

--
-- Indexes for table `service_booking`
--
ALTER TABLE `service_booking`
  ADD PRIMARY KEY (`booking_id`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `car_id` (`car_id`);

--
-- Indexes for table `specialization`
--
ALTER TABLE `specialization`
  ADD PRIMARY KEY (`specialization_id`);

--
-- Indexes for table `staff`
--
ALTER TABLE `staff`
  ADD PRIMARY KEY (`staff_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `specialization_id` (`specialization_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin`
--
ALTER TABLE `admin`
  MODIFY `admin_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `answer`
--
ALTER TABLE `answer`
  MODIFY `answer_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `brand`
--
ALTER TABLE `brand`
  MODIFY `brand_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `car`
--
ALTER TABLE `car`
  MODIFY `car_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT for table `car_images`
--
ALTER TABLE `car_images`
  MODIFY `image_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=197;

--
-- AUTO_INCREMENT for table `car_sales`
--
ALTER TABLE `car_sales`
  MODIFY `sale_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `color`
--
ALTER TABLE `color`
  MODIFY `color_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `customer`
--
ALTER TABLE `customer`
  MODIFY `customer_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `customer_payment_info`
--
ALTER TABLE `customer_payment_info`
  MODIFY `payment_info_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `customer_personal_info`
--
ALTER TABLE `customer_personal_info`
  MODIFY `personal_info_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `document`
--
ALTER TABLE `document`
  MODIFY `document_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `insurance`
--
ALTER TABLE `insurance`
  MODIFY `insurance_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `insurance_request`
--
ALTER TABLE `insurance_request`
  MODIFY `request_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `logs`
--
ALTER TABLE `logs`
  MODIFY `log_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `rental_booking`
--
ALTER TABLE `rental_booking`
  MODIFY `rental_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `review`
--
ALTER TABLE `review`
  MODIFY `review_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `service`
--
ALTER TABLE `service`
  MODIFY `service_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `service_booking`
--
ALTER TABLE `service_booking`
  MODIFY `booking_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `specialization`
--
ALTER TABLE `specialization`
  MODIFY `specialization_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `staff`
--
ALTER TABLE `staff`
  MODIFY `staff_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `answer`
--
ALTER TABLE `answer`
  ADD CONSTRAINT `answer_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `insurance_request` (`request_id`),
  ADD CONSTRAINT `answer_ibfk_2` FOREIGN KEY (`admin_id`) REFERENCES `admin` (`admin_id`);

--
-- Constraints for table `car`
--
ALTER TABLE `car`
  ADD CONSTRAINT `car_ibfk_1` FOREIGN KEY (`brand_id`) REFERENCES `brand` (`brand_id`),
  ADD CONSTRAINT `car_ibfk_2` FOREIGN KEY (`color_id`) REFERENCES `color` (`color_id`);

--
-- Constraints for table `car_images`
--
ALTER TABLE `car_images`
  ADD CONSTRAINT `car_images_ibfk_1` FOREIGN KEY (`car_id`) REFERENCES `car` (`car_id`);

--
-- Constraints for table `car_sales`
--
ALTER TABLE `car_sales`
  ADD CONSTRAINT `car_sales_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`customer_id`),
  ADD CONSTRAINT `car_sales_ibfk_2` FOREIGN KEY (`car_id`) REFERENCES `car` (`car_id`);

--
-- Constraints for table `customer_payment_info`
--
ALTER TABLE `customer_payment_info`
  ADD CONSTRAINT `fk_payment_car` FOREIGN KEY (`car_id`) REFERENCES `car` (`car_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_payment_customer` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`customer_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_payment_personal` FOREIGN KEY (`personal_info_id`) REFERENCES `customer_personal_info` (`personal_info_id`) ON DELETE CASCADE;

--
-- Constraints for table `customer_personal_info`
--
ALTER TABLE `customer_personal_info`
  ADD CONSTRAINT `fk_personal_customer` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`customer_id`) ON DELETE CASCADE;

--
-- Constraints for table `document`
--
ALTER TABLE `document`
  ADD CONSTRAINT `document_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`customer_id`);

--
-- Constraints for table `insurance_request`
--
ALTER TABLE `insurance_request`
  ADD CONSTRAINT `insurance_request_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`customer_id`),
  ADD CONSTRAINT `insurance_request_ibfk_2` FOREIGN KEY (`insurance_id`) REFERENCES `insurance` (`insurance_id`),
  ADD CONSTRAINT `insurance_request_ibfk_3` FOREIGN KEY (`car_id`) REFERENCES `car` (`car_id`);

--
-- Constraints for table `insurance_request_document`
--
ALTER TABLE `insurance_request_document`
  ADD CONSTRAINT `insurance_request_document_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `insurance_request` (`request_id`),
  ADD CONSTRAINT `insurance_request_document_ibfk_2` FOREIGN KEY (`document_id`) REFERENCES `document` (`document_id`);

--
-- Constraints for table `logs`
--
ALTER TABLE `logs`
  ADD CONSTRAINT `logs_ibfk_1` FOREIGN KEY (`staff_id`) REFERENCES `staff` (`staff_id`);

--
-- Constraints for table `rental_booking`
--
ALTER TABLE `rental_booking`
  ADD CONSTRAINT `rental_booking_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`customer_id`),
  ADD CONSTRAINT `rental_booking_ibfk_2` FOREIGN KEY (`car_id`) REFERENCES `car` (`car_id`),
  ADD CONSTRAINT `rental_booking_ibfk_3` FOREIGN KEY (`insurance_id`) REFERENCES `insurance` (`insurance_id`);

--
-- Constraints for table `review`
--
ALTER TABLE `review`
  ADD CONSTRAINT `review_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`customer_id`),
  ADD CONSTRAINT `review_ibfk_2` FOREIGN KEY (`car_id`) REFERENCES `car` (`car_id`);

--
-- Constraints for table `service`
--
ALTER TABLE `service`
  ADD CONSTRAINT `service_ibfk_1` FOREIGN KEY (`staff_id`) REFERENCES `staff` (`staff_id`),
  ADD CONSTRAINT `service_ibfk_2` FOREIGN KEY (`car_id`) REFERENCES `car` (`car_id`),
  ADD CONSTRAINT `service_ibfk_3` FOREIGN KEY (`booking_id`) REFERENCES `service_booking` (`booking_id`);

--
-- Constraints for table `service_booking`
--
ALTER TABLE `service_booking`
  ADD CONSTRAINT `service_booking_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customer` (`customer_id`),
  ADD CONSTRAINT `service_booking_ibfk_2` FOREIGN KEY (`car_id`) REFERENCES `car` (`car_id`);

--
-- Constraints for table `staff`
--
ALTER TABLE `staff`
  ADD CONSTRAINT `staff_ibfk_1` FOREIGN KEY (`specialization_id`) REFERENCES `specialization` (`specialization_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
