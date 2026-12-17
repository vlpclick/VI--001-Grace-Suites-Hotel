import { getDatabasePool } from '../config/database';
import { ApiError } from '../utils/ApiError';

export interface HotelInfo {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export const hotelService = {
  async getMainHotelInfo(): Promise<HotelInfo> {
    const result = await getDatabasePool().query<HotelInfo>(
      `SELECT id, name, address, phone, email, currency, "createdAt", "updatedAt"
       FROM "hotel_info"
       WHERE id = 'main'
       LIMIT 1`,
    );

    const hotel = result.rows[0];
    if (!hotel) {
      throw new ApiError(404, 'Hotel information is not configured.');
    }
    return hotel;
  },
};
