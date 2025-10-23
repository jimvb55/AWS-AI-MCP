interface AWSAccount {
  name: string;
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
}

class AWSAccountManager {
  private currentAccount: string;
  private accounts: Map<string, AWSAccount> = new Map();

  constructor() {
    this.currentAccount = process.env.AWS_ACCOUNT || 'production';
    this.loadAccounts();
  }

  private loadAccounts() {
    // Parse all environment variables to find AWS account configurations
    const envVars = process.env;
    const accountNames = new Set<string>();

    // Find all account names from environment variables
    Object.keys(envVars).forEach((key) => {
      if (key.startsWith('AWS_') && key.endsWith('_ACCESS_KEY_ID')) {
        const accountName = key
          .replace('AWS_', '')
          .replace('_ACCESS_KEY_ID', '')
          .toLowerCase();
        accountNames.add(accountName);
      }
    });

    // Load credentials for each account
    accountNames.forEach((accountName) => {
      const upperName = accountName.toUpperCase();
      const accessKeyId = envVars[`AWS_${upperName}_ACCESS_KEY_ID`];
      const secretAccessKey = envVars[`AWS_${upperName}_SECRET_ACCESS_KEY`];
      const region = envVars[`AWS_${upperName}_REGION`] || 'us-east-1';

      if (accessKeyId && secretAccessKey) {
        this.accounts.set(accountName, {
          name: accountName,
          accessKeyId,
          secretAccessKey,
          region,
        });
        console.log(`✅ Loaded AWS account: ${accountName} (region: ${region})`);
      }
    });

    if (this.accounts.size === 0) {
      console.warn('⚠️  No AWS accounts configured. Please set AWS credentials in environment variables.');
    } else {
      console.log(`📊 Total AWS accounts configured: ${this.accounts.size}`);
    }

    // Validate current account exists
    if (!this.accounts.has(this.currentAccount)) {
      const firstAccount = Array.from(this.accounts.keys())[0];
      if (firstAccount) {
        console.warn(`⚠️  Account '${this.currentAccount}' not found. Using '${firstAccount}' instead.`);
        this.currentAccount = firstAccount;
      }
    }
  }

  getCurrentAccount(): AWSAccount | null {
    return this.accounts.get(this.currentAccount) || null;
  }

  getCurrentAccountName(): string {
    return this.currentAccount;
  }

  getAccount(accountName: string): AWSAccount | null {
    return this.accounts.get(accountName.toLowerCase()) || null;
  }

  getAllAccounts(): { name: string; region: string }[] {
    return Array.from(this.accounts.values()).map((account) => ({
      name: account.name,
      region: account.region,
    }));
  }

  switchAccount(accountName: string): boolean {
    const account = this.getAccount(accountName);
    if (account) {
      this.currentAccount = accountName.toLowerCase();
      console.log(`🔄 Switched to AWS account: ${this.currentAccount}`);
      return true;
    }
    return false;
  }

  getCredentials(accountName?: string): {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
  } | null {
    const account = accountName ? this.getAccount(accountName) : this.getCurrentAccount();
    if (!account) {
      return null;
    }
    return {
      accessKeyId: account.accessKeyId,
      secretAccessKey: account.secretAccessKey,
      region: account.region,
    };
  }
}

// Singleton instance
export const awsAccountManager = new AWSAccountManager();
