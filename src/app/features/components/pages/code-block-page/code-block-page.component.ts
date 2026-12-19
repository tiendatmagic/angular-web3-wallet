import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CodeFile } from '@shared/components/code-block/code-block.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { CodeBlockComponent } from '@shared/components/code-block/code-block.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-code-block-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    CodeBlockComponent,
    TranslatePipe
  ],
  templateUrl: './code-block-page.component.html'
})
export class CodeBlockPageComponent {
  public readonly demoSingleCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-web3-connect',
  standalone: true,
  template: \`<button (click)="connect()">Connect Wallet</button>\`
})
export class Web3ConnectComponent {
  readonly isConnected = signal(false);

  async connect(): Promise<void> {
    console.log('Connecting to Web3 Wallet...');
    this.isConnected.set(true);
  }
}`;

  public readonly demoMultiCodeFiles: CodeFile[] = [
    {
      name: 'web3.service.ts',
      language: 'typescript',
      highlightLines: [4, 9],
      code: `import { Injectable, signal } from '@angular/core';
import { BrowserProvider, Signer } from 'ethers';

@Injectable({ providedIn: 'root' })
export class Web3Service {
  readonly account = signal<string | null>(null);
  readonly chainId = signal<number | null>(null);

  async connectWallet(): Promise<string> {
    if (!window.ethereum) throw new Error('No crypto wallet found');
    const provider = new BrowserProvider(window.ethereum);
    const signer: Signer = await provider.getSigner();
    const address = await signer.getAddress();
    this.account.set(address);
    return address;
  }
}`
    },
    {
      name: 'wallet.component.html',
      language: 'html',
      code: `<div class="wallet-card border rounded-xl p-4 bg-slate-900">
  <div class="flex items-center justify-between">
    <h3 class="text-sm font-semibold">{{ 'wallet.dashboard_title' | translate }}</h3>
    <span class="badge text-xs bg-emerald-500/20 text-emerald-400">Connected</span>
  </div>
  <p class="mt-2 text-mono text-xs text-slate-400">{{ account() }}</p>
</div>`
    },
    {
      name: 'styles.scss',
      language: 'scss',
      code: `.wallet-card {
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
}`
    }
  ];

  public readonly demoCollapsibleCode = `// Config script example
const web3Config = {
  appName: 'Angular Web3 Wallet',
  version: '2.5.0',
  networks: [
    { id: 1, name: 'Ethereum Mainnet', rpcUrl: 'https://eth-mainnet.g.alchemy.com/v2/demo' },
    { id: 42161, name: 'Arbitrum One', rpcUrl: 'https://arb1.arbitrum.io/rpc' },
    { id: 56, name: 'BNB Smart Chain', rpcUrl: 'https://bsc-dataseed.binance.org' }
  ]
};`;
}
