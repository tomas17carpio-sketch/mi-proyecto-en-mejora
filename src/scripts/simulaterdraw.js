/**
 * @fileoverview Script to simulate the drawing process for a finished raffle.
 * It finds a raffle that needs a winner, picks a random ticket, and declares the winner.
 */

const inquirer = require('inquirer');
const mongoose = require('mongoose');
const config = require('../config');
const RaffleModel = require('../infrastructure/persistence/models/RaffleModel');
const TicketModel = require('../infrastructure/persistence/models/TicketModel');
const { generateRandomInteger } = require('../shared/utils/randomGenerator');

const selectRaffleAndDraw = async () => {
  console.log('🔍 Searching for raffles that are ready for a draw...');
  const rafflesToDraw = await RaffleModel.findFinishedWithoutWinner();

  if (rafflesToDraw.length === 0) {
    console.log('ℹ️ No raffles ready for a draw were found.');
    return;
  }

  const choices = rafflesToDraw.map(r => ({
    name: `${r.title} (ID: ${r.id})`,
    value: r.id,
  }));

  const { raffleId } = await inquirer.prompt([
    {
      type: 'list',
      name: 'raffleId',
      message: 'Select a raffle to simulate the draw for:',
      choices,
    },
  ]);

  const raffle = await RaffleModel.findById(raffleId);
  const tickets = await TicketModel.find({ raffleId });

  if (tickets.length === 0) {
    console.log(`❌ Raffle '${raffle.title}' has no tickets. Cannot draw a winner.`);
    return;
  }

  const { confirm } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: `Found ${tickets.length} tickets. Proceed to draw a winner for '${raffle.title}'?`,
      default: false,
    },
  ]);

  if (!confirm) {
    console.log('Draw cancelled by user.');
    return;
  }

  const winningTicketIndex = generateRandomInteger(0, tickets.length - 1);
  const winningTicket = tickets[winningTicketIndex];

  // Use a transaction to ensure atomicity
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Mark the ticket as the winner
    await TicketModel.findByIdAndUpdate(winningTicket.id, { isWinner: true }, { session });
    
    // Assign the winner to the raffle
    await RaffleModel.findByIdAndUpdate(raffleId, { winnerId: winningTicket.userId }, { session });

    await session.commitTransaction();
    console.log(`🎉 SUCCESS! The winner for raffle '${raffle.title}' is User ID: ${winningTicket.userId} (Ticket #${winningTicket.ticketNumber})`);
  } catch (error) {
    await session.abortTransaction();
    console.error('❌ An error occurred during the draw. Transaction has been rolled back:', error.message);
  } finally {
    session.endSession();
  }
};

const simulateDraw = async () => {
  console.log('🚀 Starting raffle draw simulation...');
  try {
    await mongoose.connect(config.get('database.uri'), config.get('database.options'));
    console.log('✅ Connected to the database.');
    await selectRaffleAndDraw();
  } catch (error) {
    console.error('❌ An error occurred:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from the database.');
  }
};

simulateDraw();