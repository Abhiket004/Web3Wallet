export class AuthService {
    /**
     * Fetch a new secure nonce from the backend.
     */
    async getNonce() {
        const response = await fetch('/api/auth/nonce');
        if (!response.ok) {
            throw new Error('Failed to fetch nonce');
        }
        const data = await response.json();
        return data.nonce;
    }

    /**
     * Send the signed message to the backend for verification.
     */
    async verifySignature(address, message, signature) {
        const response = await fetch('/api/auth/verify', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ address, message, signature }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Verification failed');
        }

        const data = await response.json();
        return data; // contains token and address
    }

    /**
     * Performs the full login flow given an an unlocked wallet instance.
     */
    async login(wallet) {
        try {
            // 1. Get a Nonce
            const nonce = await this.getNonce();

            // 2. Construct SIWE Message
            // We follow a format similar to EIP-4361 but simplified
            const message = `Please sign this message to authenticate with Web3Wallet.
This request will not trigger a blockchain transaction or cost any gas fees.

Wallet address: ${wallet.address}
Nonce: ${nonce}`;

            // 3. Sign the message
            const signature = await wallet.signMessage(message);

            // 4. Verify on Backend
            const result = await this.verifySignature(wallet.address, message, signature);

            if (result.success && result.token) {
                // Store the session token locally
                localStorage.setItem('auth_token', result.token);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    }

    /**
     * Clear the session token
     */
    logout() {
        localStorage.removeItem('auth_token');
    }

    /**
     * Check if user is authenticated (naively by token presence)
     */
    isAuthenticated() {
        return !!localStorage.getItem('auth_token');
    }
}
