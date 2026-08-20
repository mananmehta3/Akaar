import type { AppUser } from '../types';
import { DEMO_SELLER_PRINTER_ID } from './printers';

export const DEMO_CUSTOMER: AppUser = {
  id: 'cust-rohan',
  name: 'Rohan Kapadia',
  email: 'customer@akaar.com',
  role: 'customer',
};

export const DEMO_SELLER: AppUser = {
  id: DEMO_SELLER_PRINTER_ID,
  name: 'Arjun Mehta',
  email: 'seller@akaar.com',
  role: 'seller',
};

export const DEMO_PASSWORD = 'lilmohan123';
