import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import Keycloak from 'keycloak-js';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
  <div class="shell">
    <nav>
      <div class="brand">ClaimFlow</div>
      @for (p of pages(); track p) {
        <button [class.on]="page() === p" (click)="go(p)">{{ p }}</button>
      }
      <div class="who">{{ user() }}<button (click)="logout()">Log out</button></div>
    </nav>

    <main>
      <h1>{{ page() }}</h1>
      @if (message()) { <p class="note" role="status">{{ message() }}</p> }

      @if (page() === 'Dashboard') {
        <div class="grid">
          <section class="panel summary">
            <div class="donut" [style.background]="donut()"><span>{{ claims().length }} claims</span></div>
            <ul>
              @for (s of statuses; track s) {
                <li><i [class]="s"></i>{{ label(s) }} <b>{{ count(s) }}</b></li>
              }
            </ul>
          </section>
          <section class="panel">
            <p class="muted">Total claimed</p><div class="big">{{ inr(sum()) }}</div>
            <p class="muted">Total approved</p><div class="big">{{ inr(sum('APPROVED')) }}</div>
          </section>
        </div>
      }

      @if (page() === 'Claims') {
        <div class="tools">
          <input placeholder="Search policy or reason" [(ngModel)]="search">
          <select [(ngModel)]="filter">
            <option value="">All statuses</option>
            @for (s of statuses; track s) { <option [value]="s">{{ label(s) }}</option> }
          </select>
        </div>
        <div class="split">
          <section class="panel list">
            @for (c of visible(); track c.id) {
              <button class="item" [class.on]="selected()?.id === c.id" (click)="selected.set(c)">
                <span><b>Claim {{ c.id }}</b><small>{{ c.policyNumber }}, {{ c.reason }}</small></span>
                <span class="right">{{ inr(c.amount) }}<em [class]="'badge ' + c.status">{{ label(c.status) }}</em></span>
              </button>
            } @empty { <p class="muted">No claims match. Clear the search or status.</p> }
          </section>

          @if (selected(); as c) {
            <section class="panel detail">
              <h2>Claim {{ c.id }}</h2>
              <div class="big">{{ inr(c.amount) }}</div>
              <p class="muted">{{ c.policyNumber }}</p>
              <p>{{ c.reason }}</p>
              @if (c.riskFlags) { <p class="risk">⚠ {{ c.riskFlags }}</p> }
              <ol class="track">
                <li class="done">Submitted</li>
                <li [class.done]="c.status !== 'SUBMITTED'">Under review</li>
                <li [class.done]="c.status === 'APPROVED' || c.status === 'REJECTED'">
                  {{ c.status === 'REJECTED' ? 'Rejected' : 'Approved' }}
                </li>
              </ol>
              @if (c.status === 'SUBMITTED') {
                <button class="primary" (click)="move(c.id, 'UNDER_REVIEW')">Start review</button>
              }
              @if (c.status === 'UNDER_REVIEW') {
                <button class="primary" (click)="move(c.id, 'APPROVED')">Approve</button>
                <button class="danger" (click)="move(c.id, 'REJECTED')">Reject</button>
              }
            </section>
          }
        </div>
      }

      @if (page() === 'Policies') {
        <section class="panel tools">
          <input placeholder="Customer name" [(ngModel)]="holder">
          <select [(ngModel)]="type"><option>HEALTH</option><option>MOTOR</option><option>LIFE</option></select>
          <input type="number" placeholder="Cover amount" [(ngModel)]="cover">
          <button class="primary" (click)="addPolicy()" [disabled]="!holder || !cover">Create policy</button>
        </section>
        <div class="cards">
          @for (p of policies(); track p.id) {
            <section class="panel">
              <h2>{{ p.holderName }}</h2>
              <p class="muted">{{ p.policyNumber }}</p>
              <div class="big">{{ inr(p.coverAmount) }}</div>
              <p>{{ p.type }} cover, {{ p.active ? 'active' : 'inactive' }} until {{ p.endDate }}</p>
            </section>
          }
        </div>
      }

      @if (page() === 'New claim') {
        <section class="panel form">
          <label>Policy number
            <input [(ngModel)]="policyNumber" (blur)="checkPolicy()">
          </label>
          @if (policy(); as p) {
            <p class="muted">{{ p.type }} policy, covers up to {{ inr(p.coverAmount) }}</p>
          }
          <label>Amount <input type="number" [(ngModel)]="amount"></label>
          <label>What happened? <textarea rows="3" [(ngModel)]="reason"></textarea></label>
          <button class="primary" (click)="submit()"
                  [disabled]="busy() || !policyNumber || !amount || !reason">Submit claim</button>
        </section>
      }
    </main>
  </div>`
})
export class App {
  private http = inject(HttpClient);
  private kc = new Keycloak({
    url: 'http://localhost:8085', realm: 'claimflow', clientId: 'claimflow-ui'
  });

  statuses = ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'];
  colors = ['#8a94a6', '#d99100', '#12805c', '#c2413b'];
  pages = signal<string[]>([]);
  page = signal('');
  user = signal('');
  message = signal('');
  busy = signal(false);
  claims = signal<any[]>([]);
  policies = signal<any[]>([]);
  selected = signal<any>(null);
  policy = signal<any>(null);
  search = '';
  filter = '';
  holder = '';
  type = 'HEALTH';
  cover: number | null = null;
  policyNumber = '';
  amount: number | null = null;
  reason = '';

  constructor() { this.start(); }

  async start() {
    try {
      await this.kc.init({ onLoad: 'login-required' });
      this.user.set(this.kc.tokenParsed?.['preferred_username']);
      const officer = this.kc.hasRealmRole('OFFICER');
      this.pages.set(officer ? ['Dashboard', 'Claims', 'Policies'] : ['New claim']);
      this.page.set(this.pages()[0]);
      if (officer) { this.loadClaims(); this.loadPolicies(); }
    } catch {
      this.message.set('Login failed. Reload the page to try again.');
    }
  }

  go(page: string) { this.page.set(page); this.message.set(''); }
  label(s: string) { return s.charAt(0) + s.slice(1).toLowerCase().replace('_', ' '); }
  inr(n: number) { return '₹' + Number(n).toLocaleString('en-IN'); }
  count(s: string) { return this.claims().filter(c => c.status === s).length; }
  sum(s?: string) {
    return this.claims().filter(c => !s || c.status === s).reduce((t, c) => t + c.amount, 0);
  }

  donut() {
    const total = this.claims().length || 1;
    let from = 0;
    const parts = this.statuses.map((s, i) => {
      const to = from + this.count(s) / total * 100;
      const part = `${this.colors[i]} ${from}% ${to}%`;
      from = to;
      return part;
    });
    return `conic-gradient(${parts.join(', ')})`;
  }

  visible() {
    const q = this.search.toLowerCase();
    return this.claims().filter(c =>
      (!this.filter || c.status === this.filter) &&
      `${c.policyNumber} ${c.reason}`.toLowerCase().includes(q));

  }

  private async options() {
    await this.kc.updateToken(30);
    return { headers: { Authorization: `Bearer ${this.kc.token}` } };
  }

  private fail(e: any) {
    this.busy.set(false);
    this.message.set(
      e.status === 409 ? 'That claim already exists or cannot move to this status.' :
      e.status === 404 ? 'Policy number not found. Check it and try again.' :
      e.status === 400 ? 'Check the details. The policy may be inactive or the amount above cover.' :
      `Request failed (${e.status}). Check that the services are running.`);
  }

  async loadClaims() {
    this.http.get<any[]>('/api/claims', await this.options()).subscribe({
      next: list => {
        list.sort((a, b) => b.id - a.id);
        this.claims.set(list);
        this.selected.set(list.find(c => c.id === this.selected()?.id) ?? list[0] ?? null);
      },
      error: e => this.fail(e)
    });
  }

  async loadPolicies() {
    this.http.get<any[]>('/api/policies', await this.options())
      .subscribe({ next: list => this.policies.set(list), error: e => this.fail(e) });
  }

  async move(id: number, status: string) {
    this.http.patch(`/api/claims/${id}/status?status=${status}`, null, await this.options())
      .subscribe({ next: () => this.loadClaims(), error: e => this.fail(e) });
  }

  async addPolicy() {
    const body = { holderName: this.holder, type: this.type, coverAmount: this.cover };
    this.http.post<any>('/api/policies', body, await this.options()).subscribe({
      next: p => {
        this.holder = '';
        this.cover = null;
        this.message.set(`Policy ${p.policyNumber} created`);
        this.loadPolicies();
      },
      error: e => this.fail(e)
    });
  }

  async checkPolicy() {
    this.policy.set(null);
    const n = this.policyNumber.trim().toUpperCase();
    if (!n) return;
    this.http.get<any>(`/api/policies/${n}`, await this.options()).subscribe({
      next: p => { this.policy.set(p); this.message.set(''); },
      error: e => this.fail(e)
    });
  }

  async submit() {
    this.busy.set(true);
    const body = { policyNumber: this.policyNumber.trim().toUpperCase(),
                   amount: this.amount, reason: this.reason.trim() };
    this.http.post<any>('/api/claims', body, await this.options()).subscribe({
      next: c => {
        this.policyNumber = this.reason = '';
        this.amount = null;
        this.policy.set(null);
        this.busy.set(false);
        this.message.set(`Claim ${c.id} submitted`);
      },
      error: e => this.fail(e)
    });
  }

  logout() { this.kc.logout(); }
}
