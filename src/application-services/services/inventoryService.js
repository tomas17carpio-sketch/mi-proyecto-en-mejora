import { raffleRepository } from '../repositories/raffleRepository.js';

export class InventoryService {
  static async updateRaffleInventory(raffleId, soldNumbers) {
    const raffle = await raffleRepository.findById(raffleId);
    raffle.updateAvailableNumbers(soldNumbers);
    return await raffleRepository.update(raffleId, raffle);
  }
}