import { Router, Request, Response } from 'express';
import { awsAccountManager } from '../utils/awsAccounts';

const router = Router();

// Get all available AWS accounts
router.get('/', (req: Request, res: Response) => {
  try {
    const accounts = awsAccountManager.getAllAccounts();
    const currentAccount = awsAccountManager.getCurrentAccountName();
    
    res.json({
      success: true,
      currentAccount,
      accounts,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Get accounts error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get accounts',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Switch to a different AWS account
router.post('/switch', (req: Request, res: Response) => {
  try {
    const { accountName } = req.body;

    if (!accountName) {
      return res.status(400).json({
        success: false,
        error: 'Account name is required',
      });
    }

    const success = awsAccountManager.switchAccount(accountName);

    if (success) {
      res.json({
        success: true,
        currentAccount: awsAccountManager.getCurrentAccountName(),
        message: `Switched to account: ${accountName}`,
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(404).json({
        success: false,
        error: `Account '${accountName}' not found`,
      });
    }
  } catch (error) {
    console.error('Switch account error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to switch account',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Get current account details
router.get('/current', (req: Request, res: Response) => {
  try {
    const currentAccount = awsAccountManager.getCurrentAccount();
    
    if (currentAccount) {
      res.json({
        success: true,
        account: {
          name: currentAccount.name,
          region: currentAccount.region,
        },
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'No current account found',
      });
    }
  } catch (error) {
    console.error('Get current account error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get current account',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
