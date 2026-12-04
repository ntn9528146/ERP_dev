export interface QuestionItem {
  text: string;
  options?: string[];
  answer: string;
}

export const ACCOUNTANCY_055_BANK: {
  partA_1M: QuestionItem[];
  partA_3M: QuestionItem[];
  partA_4M: QuestionItem[];
  partA_6M: QuestionItem[];
  partB_1M: QuestionItem[];
  partB_3M: QuestionItem[];
  partB_4M: QuestionItem[];
  partB_6M: QuestionItem[];
} = {
  partA_1M: [
    {
      text: "A, B and C are partners sharing profits in the ratio of 4:3:2. W.e.f. 1st April 2026 they decided to share future profits equally. On that date, Workmen Compensation Reserve appears at ₹27,000 and liability is ₹36,000. Partners decided not to alter book values. What adjustment entry will be passed?",
      options: ["(A) A's Capital Dr. ₹1,000 To C's Capital A/c ₹1,000", "(B) C's Capital Dr. ₹1,000 To A's Capital A/c ₹1,000", "(C) WCR Dr. ₹27,000 To A ₹12,000, B ₹9,000, C ₹6,000", "(D) Revaluation Dr. ₹9,000 To Claim ₹9,000"],
      answer: "(B) C's Capital Dr. ₹1,000 To A's Capital A/c ₹1,000 (Net Revaluation loss ₹9,000; A sacrifices 1/9 = ₹1,000, C gains 1/9 = ₹1,000)"
    },
    {
      text: "Aman and Suman share profits in 3:2. Opening capitals on 1st April 2025 were ₹2,00,000 and ₹3,00,000. After dividing Net Profit of ₹3,00,000 and adjusting drawings, closing capitals on 31st March 2026 were ₹3,00,000 and ₹4,00,000. Interest on drawings @10% p.a. on Aman's drawings will be:",
      options: ["(A) ₹4,000", "(B) ₹8,000", "(C) ₹40,000", "(D) ₹80,000"],
      answer: "(A) ₹4,000 (Aman's Drawings = 2,00,000 + 1,80,000 - 3,00,000 = ₹80,000; Interest for 6 months @10% = ₹4,000)"
    },
    {
      text: "Assertion (A): Issue price received above face value on issue of shares is credited to Securities Premium Account and not Statement of Profit & Loss.\nReason (R): On forfeiture of shares, Securities Premium not received is debited.",
      options: ["(A) Both (A) and (R) are true and (R) is correct explanation of (A)", "(B) Both (A) and (R) are true but (R) is not correct explanation of (A)", "(C) (A) is false but (R) is true", "(D) (A) is true but (R) is false"],
      answer: "(B) Both (A) and (R) are true but (R) is not the correct explanation of (A)"
    },
    {
      text: "A Ltd. invited applications for 50,000 shares of ₹10 each at par. Applications were received for 80,000 shares and pro-rata allotment was made to applicants of 60,000 shares. Application is ₹3 and Allotment is ₹4. Amount received on allotment from an applicant who applied for 6,000 shares will be:",
      options: ["(A) ₹20,000", "(B) ₹24,000", "(C) ₹21,000", "(D) ₹17,000"],
      answer: "(D) ₹17,000 (Allotted = 5,000 shares; Allotment due = ₹20,000 less excess application ₹3,000 = ₹17,000)"
    },
    {
      text: "R and S share profits in 3:2. On 1st January 2026, the firm granted loans of ₹24,000 to R and ₹6,000 to S at 10% p.a. Loss before interest for the year ended 31st March 2026 was ₹2,650. Share of loss borne by R and S after interest on loans is:",
      options: ["(A) R ₹2,040 and S ₹1,360", "(B) R ₹3,390 and S ₹2,260", "(C) R ₹1,590 and S ₹1,060", "(D) R ₹1,140 and S ₹760"],
      answer: "(D) R ₹1,140 and S ₹760 (Interest on loan for 3 months = ₹600 + ₹150 = ₹750 income; Net Loss = 2,650 - 750 = ₹1,900 divided in 3:2)"
    },
    {
      text: "A, B and C were partners in 5:3:2. A died on 1st October 2025. Goodwill is valued at 2 years' purchase of average profits of last 3 years (₹3,28,000; ₹3,46,000; ₹4,00,000). Goodwill payable by B and C to A's executor is:",
      options: ["(A) ₹1,79,000 and ₹1,79,000", "(B) ₹2,14,800 and ₹1,43,200", "(C) ₹4,29,600 and ₹2,86,400", "(D) ₹2,23,750 and ₹1,34,250"],
      answer: "(B) ₹2,14,800 and ₹1,43,200 (Average Profit = ₹3,58,000; Firm Goodwill = ₹7,16,000; A's share = ₹3,58,000 contributed by B & C in 3:2)"
    },
    {
      text: "X, Y and Z share profits in 4:3:3. Z is guaranteed minimum profit of ₹50,000 p.a., deficiency borne by X and Y equally. Firm's profit for 2025-26 is ₹40,000. Deficiency borne by X and Y respectively will be:",
      options: ["(A) X ₹25,000 & Y ₹25,000", "(B) X ₹21,714 & Y ₹16,286", "(C) X ₹19,000 & Y ₹19,000", "(D) X ₹5,000 & Y ₹5,000"],
      answer: "(C) X ₹19,000 & Y ₹19,000 (Z's normal share = ₹12,000; Deficiency = ₹38,000 borne equally ₹19,000 each)"
    },
    {
      text: "L and M share profits in 5:3. On N's admission, Investments stood at ₹3,00,000 and Investment Fluctuation Reserve at ₹40,000. M took over 40% of investments at ₹1,10,000 and remaining investments were revalued at ₹1,50,000. Effect on Revaluation A/c is:",
      options: ["(A) Credited ₹10,000", "(B) Debited ₹10,000", "(C) Credited ₹5,000", "(D) No effect on Revaluation A/c"],
      answer: "(D) No effect on Revaluation A/c (Total fall = ₹10,000 + ₹30,000 = ₹40,000 fully absorbed by IFR ₹40,000)"
    },
    {
      text: "Ravinder and Savita share profits in 3:2. Kavita is admitted for 1/5th share and brings ₹3,00,000 including ₹30,000 for goodwill. Based on Kavita's capital, Savita's adjusted capital will be:",
      options: ["(A) ₹4,32,000", "(B) ₹5,00,000", "(C) ₹3,00,000", "(D) ₹6,00,000"],
      answer: "(A) ₹4,32,000 (Kavita's capital = ₹2,70,000; Total Capital = ₹13,50,000; Savita's 8/25 share = ₹4,32,000)"
    },
    {
      text: "Machinery was appearing in the books at ₹12,00,000 and was found undervalued by 20%. At what value will machinery appear in the reconstituted Balance Sheet?",
      options: ["(A) ₹14,00,000", "(B) ₹15,00,000", "(C) ₹12,00,000", "(D) ₹16,00,000"],
      answer: "(B) ₹15,00,000 (12,00,000 / 0.80 = ₹15,00,000)"
    },
    {
      text: "Tanya Ltd. issued 1,00,000 equity shares of ₹10 each at ₹2 premium (₹4 on Application incl. ₹1 premium, ₹5 on Allotment incl. ₹1 premium, ₹3 on Call). Ravi holding 3,000 shares failed to pay allotment and his shares were forfeited. Later 2,000 shares were reissued at ₹9 fully paid. Amount transferred to Capital Reserve is:",
      options: ["(A) ₹4,000", "(B) ₹7,000", "(C) ₹10,000", "(D) ₹6,000"],
      answer: "(A) ₹4,000 (Forfeited capital on 2,000 shares = 2,000 × ₹3 = ₹6,000 less discount on reissue ₹2,000 = ₹4,000)"
    },
    {
      text: "Aarav Ltd. took over assets of ₹18,00,000 and liabilities of ₹2,50,000 of Mehul Ltd. Purchase consideration was discharged by issuing 12,000 equity shares of ₹100 each at 25% premium and ₹1,00,000 by bank draft. Goodwill / Capital Reserve arising is:",
      options: ["(A) Goodwill ₹50,000", "(B) Capital Reserve ₹50,000", "(C) Goodwill ₹1,50,000", "(D) Capital Reserve ₹1,50,000"],
      answer: "(A) Goodwill ₹50,000 (PC = ₹15,00,000 + ₹1,00,000 = ₹16,00,000; Net Assets = ₹15,50,000; Goodwill = ₹50,000)"
    },
    {
      text: "Choose the correct sequence of events on retirement of a partner:\n(i) Preparation of Revaluation A/c\n(ii) Transfer of balance due to Retiring Partner's Loan A/c\n(iii) Preparation of Partners' Capital A/c\n(iv) Treatment of Goodwill",
      options: ["(A) (iv), (i), (ii), (iii)", "(B) (i), (iv), (iii), (ii)", "(C) (iii), (ii), (i), (iv)", "(D) (ii), (iv), (i), (iii)"],
      answer: "(B) (i), (iv), (iii), (ii)"
    },
    {
      text: "On dissolution, a creditor of ₹40,000 accepts ₹30,000 in full settlement and another creditor of ₹15,000 is paid in full. What amount is transferred to Realisation A/c to close Creditors A/c?",
      options: ["(A) ₹55,000", "(B) ₹45,000", "(C) ₹70,000", "(D) ₹40,000"],
      answer: "(A) ₹55,000 (Book value of creditors ₹40,000 + ₹15,000 = ₹55,000 is transferred to close Creditors A/c)"
    },
    {
      text: "Ritika Ltd. issued 1,000 equity shares of ₹80 each at ₹10 premium. ₹50 per share (including ₹6 premium) was called and duly received. Subscribed but not fully paid-up capital in Balance Sheet is:",
      options: ["(A) ₹50,000", "(B) ₹44,000", "(C) ₹56,000", "(D) NIL"],
      answer: "(B) ₹44,000 (1,000 shares × ₹44 called-up capital = ₹44,000)"
    },
    {
      text: "Which of the following items is NOT transferred to Realisation Account on dissolution of a firm?\nA. Goodwill in books  B. Employees Provident Fund  C. Provision for Doubtful Debts  D. General Reserve  E. Bank Balance",
      options: ["(A) D only", "(B) A, B and C", "(C) D and E", "(D) B, D and E"],
      answer: "(C) D and E (General Reserve goes to Partners' Capital A/c and Bank Balance goes to Bank A/c)"
    },
    {
      text: "In the absence of a Partnership Deed, interest on partner's loan to the firm is allowed at:",
      options: ["(A) 6% p.a. as a charge against profit", "(B) 6% p.a. as an appropriation of profit", "(C) 10% p.a. as a charge against profit", "(D) No interest is allowed"],
      answer: "(A) 6% p.a. as a charge against profit"
    },
    {
      text: "If fixed amount is withdrawn by a partner at the beginning of each quarter throughout the year, interest on drawings is calculated for an average period of:",
      options: ["(A) 6 months", "(B) 7.5 months", "(C) 4.5 months", "(D) 6.5 months"],
      answer: "(B) 7.5 months"
    },
    {
      text: "Discount or Loss on Issue of Debentures is written off in the year of allotment first from _______ and balance from _______.",
      options: ["(A) Securities Premium; Statement of Profit & Loss (Finance Cost)", "(B) General Reserve; Capital Reserve", "(C) Statement of P&L; Share Capital", "(D) Capital Reserve; Goodwill"],
      answer: "(A) Securities Premium; Statement of Profit & Loss (Finance Cost)"
    },
    {
      text: "As per AS-26, Goodwill is recorded in the books of accounts only when:",
      options: ["(A) It is self-generated", "(B) Consideration in money or money's worth has been paid for it", "(C) Partners decide mutually without valuation", "(D) At the end of every financial year"],
      answer: "(B) Consideration in money or money's worth has been paid for it"
    }
  ],
  partA_3M: [
    {
      text: "Amit, Akash and Ayush decided to dissolve their firm. Pass necessary journal entries after transferring all assets (except Cash/Bank) and outside liabilities to Realisation Account:\n(i) Debtors amounted to ₹82,000; Provision for Doubtful Debts ₹6,000. Debtors of ₹12,000 proved bad and remaining were taken over by a debt collection agency at 80% of book value.\n(ii) Amit agreed to pay his wife's loan of ₹20,000 in settlement of a loan of ₹25,000 given by the firm to Amit.\n(iii) Creditors of ₹40,000: ₹10,000 took furniture costing ₹8,000 in full settlement, and remaining allowed 10% discount.\nOR\nL, B and P decided to dissolve their firm. Identify who bears and who pays realisation expenses in each case:\nCase I: Realisation A/c Dr. ₹10,000 To L's Capital A/c ₹10,000\nCase II: L's Capital A/c Dr. ₹10,000 To P's Capital A/c ₹10,000\nCase III: P's Capital A/c Dr. ₹10,000 To Cash A/c ₹10,000",
      answer: "(i) Bank A/c Dr. ₹56,000 To Realisation A/c ₹56,000 (80% of ₹70,000); (ii) Realisation A/c Dr. ₹20,000 To Amit's Capital A/c ₹20,000 & Amit's Capital A/c Dr. ₹25,000 To Loan to Amit A/c ₹25,000; (iii) Realisation A/c Dr. ₹27,000 To Bank A/c ₹27,000. [OR: Case I: Borne by Firm, Paid by L; Case II: Borne by L, Paid by P; Case III: Borne by P, Paid by Firm]"
    },
    {
      text: "B, C and D are partners sharing profits in 1:1:1. Partnership deed provides salary: B ₹2,000/month, C ₹16,000 p.a., D ₹4,000/quarter. Amit, an employee, was entitled to half-yearly salary of ₹5,000 which was omitted. Calculate profit/loss appropriated to each partner when profit/loss before adjustments is:\nCase 1: Profit ₹72,000  |  Case 2: Profit ₹45,000  |  Case 3: Loss ₹20,000",
      answer: "Employee salary = ₹10,000 (charge). Partner salaries: B ₹24,000, C ₹16,000, D ₹16,000 (Total ₹56,000). Case 1: Net Profit ₹62,000 -> Salaries ₹56,000 + Divisible profit ₹2,000 each; Case 2: Net Profit ₹35,000 -> Appropriated in 3:2:2 (B ₹15,000, C ₹10,000, D ₹10,000); Case 3: Net Loss ₹30,000 -> Shared equally ₹10,000 each (no partner salary)."
    },
    {
      text: "Drum Ltd. acquired assets worth ₹6,00,000 and liabilities worth ₹40,000 of Crane Ltd. at an agreed purchase consideration of ₹6,30,000, discharged by issuing 10% Debentures of ₹100 each at 10% discount.\n(i) Calculate the number of debentures issued.\n(ii) Pass necessary journal entries in the books of Drum Ltd.\nOR\nZed Ltd. issued 5,000, 9% Debentures of ₹100 each at 5% discount, redeemable at 10% premium after 5 years. Pass journal entries for issue and writing off loss on issue of debentures if Securities Premium balance is ₹40,000.",
      answer: "(i) Number of debentures = 6,30,000 / 90 = 7,000 debentures. (ii) Sundry Assets Dr. ₹6,00,000, Goodwill Dr. ₹70,000 To Sundry Liabilities ₹40,000, To Crane Ltd. ₹6,30,000; Crane Ltd. Dr. ₹6,30,000, Discount on Issue Dr. ₹70,000 To 10% Debentures ₹7,00,000."
    },
    {
      text: "Calculate goodwill of a firm on the basis of 3 years' purchase of average profits of last 5 years:\n2021-22: Loss ₹(1,00,000); 2022-23: ₹30,00,000; 2023-24: ₹16,00,000; 2024-25: ₹17,50,000; 2025-26: ₹18,50,000.\nAdjustments:\n(i) On 1st Jan 2025, loss by fire ₹3,00,000; insurance claim received ₹70,000.\n(ii) During 2025-26, ₹80,000 realized from sale of scrapped machinery (credited to P&L).\n(iii) During 2025-26, wages of ₹50,000 were debited twice inadvertently.",
      answer: "Adjusted Profits: 2021-22: (1,00,000); 2022-23: 30,00,000; 2023-24: 16,00,000; 2024-25: 17,50,000 + 2,30,000 = 19,80,000; 2025-26: 18,50,000 - 80,000 + 50,000 = 18,20,000. Total = ₹83,00,000; Average = ₹16,60,000; Goodwill = ₹16,60,000 × 3 = ₹49,80,000."
    }
  ],
  partA_4M: [
    {
      text: "XYZ Ltd. was registered with authorised capital of ₹80,00,000 divided into 8,00,000 equity shares of ₹10 each. Company offered 1,00,000 shares at ₹2 premium payable as: ₹3 on application (incl. ₹1 premium), ₹6 on allotment (incl. ₹1 premium), balance on call. Applications were received for 1,25,000 shares; 5,000 were rejected and remaining allotted pro-rata. Raja holding 10,000 shares failed to pay allotment and call, and his shares were forfeited. Show Share Capital in Balance Sheet with Notes to Accounts.",
      answer: "Subscribed & Fully Paid: 90,000 shares @ ₹10 = ₹9,00,000 + Share Forfeiture A/c (10,000 × ₹2.40 = ₹24,000) = ₹9,24,000 shown under Shareholders' Funds -> Share Capital."
    },
    {
      text: "S, D and A share profits in 5:2:3 with fixed capitals of ₹1,00,000, ₹50,000 and ₹50,000. S is entitled to 10% commission on net profit after charging such commission. Net profit of ₹1,10,000 for 2025-26 was distributed without providing S's commission.\n(i) Calculate S's commission.\n(ii) Pass the entry passed for wrong distribution.\n(iii) Pass single adjusting entry at the beginning of next year.\nOR\nAlpha, Beta and Delta were partners. Delta died on 31st Aug 2023 and ₹3,22,000 was payable to his executors. ₹22,000 was paid immediately and balance in 3 equal annual instalments with 10% p.a. interest on 31st March 2024, 2025 and 2026. Prepare Delta's Executors Account.",
      answer: "(i) Commission = 1,10,000 × 10/110 = ₹10,000; (ii) P&L Appropriation Dr. ₹1,10,000 To S ₹55,000, D ₹22,000, A ₹33,000; (iii) Adjusting Entry: D's Current A/c Dr. ₹2,000, A's Current A/c Dr. ₹3,000 To S's Current A/c ₹5,000."
    }
  ],
  partA_6M: [
    {
      text: "(I) Pass journal entries for Issue of Debentures:\n(a) Arman Ltd. issued 750, 12% Debentures of ₹100 each at 10% discount, redeemable at 5% premium.\n(b) Sohan Ltd. issued 800, 9% Debentures of ₹100 each at ₹20 premium, redeemable at ₹10 premium.\n(II) X Ltd. took a loan of ₹4,00,000 from Development Bank and issued 5,000, 9% Debentures of ₹100 each as collateral security (recorded via journal entry). Pass entries and show Balance Sheet extract.",
      answer: "(I)(a) Loss on Issue Dr. ₹11,250 (₹7,500 discount + ₹3,750 premium on redemption); (I)(b) Securities Premium Cr. ₹16,000, Loss on Issue Dr. ₹8,000, Premium on Redemption Cr. ₹8,000; (II) Debenture Suspense A/c Dr. ₹5,00,000 To 9% Debentures ₹5,00,000 (shown as deduction from 9% Debentures under Long-Term Borrowings)."
    },
    {
      text: "A, B and C share profits in 4:3:3 and change ratio to 3:2:5 w.e.f. 1st April 2026. Balance Sheet shows: Creditors ₹1,20,000, General Reserve ₹2,00,000, P&L A/c ₹60,000; Capitals: A ₹3,00,000, B ₹2,50,000, C ₹2,00,000; Land & Building ₹4,00,000, Machinery ₹90,000, Stock ₹1,50,000, Debtors ₹1,00,000, Cash ₹2,80,000. Adjustments: Goodwill ₹1,50,000; Land & Building revalued at ₹4,50,000; Provision for Doubtful Debts @5%; Unrecorded liability ₹20,000.\nAnswer:\n(i) Sacrificing/Gaining share of partners.\n(ii) Journal entry for goodwill.\n(iii) Net gain on revaluation.\n(iv) Closing capital of C after all adjustments.",
      answer: "(i) A sacrifices 1/10, B sacrifices 1/10, C gains 1/5; (ii) C's Capital Dr. ₹30,000 To A ₹15,000, To B ₹15,000; (iii) Revaluation Gain = 50,000 - 5,000 - 20,000 = ₹25,000; (iv) C's Closing Capital = 2,00,000 + 60,000 (GR) + 18,000 (P&L) + 7,500 (Rev) - 30,000 (GW) = ₹2,55,500."
    },
    {
      text: "X and Y share profits in 1:2 (Capitals: X ₹1,50,000, Y ₹3,00,000; General Reserve ₹6,000; P&L Cr. ₹3,000; Debtors ₹40,000 less Provision ₹500; Stock ₹1,20,000; Patents ₹5,000). They admit Z for 1/4th share on 1st April 2026: (i) Goodwill ₹60,000; Z brings machinery ₹5,000 and furniture ₹10,000 towards his goodwill share; (ii) Debtor of ₹10,000 became insolvent, 50% recovered; (iii) Provision raised to 10% on good debtors; (iv) Patents valueless; (v) Stock overvalued by 20%; (vi) Unforeseen liability ₹3,500; (vii) Z brings capital equal to 1/4th of combined adjusted capitals of X and Y. Pass journal entries and prepare Reconstituted Balance Sheet.\nOR\nA, B and C share profits in 2:2:1. On 31.03.2026 C retires (Goodwill ₹45,000; Stock fell from ₹18,000 to ₹14,400; Furniture rose from ₹8,200 to ₹10,200; Premises rose from ₹1,80,000 to ₹1,89,000; Provision for Doubtful Debts reduced from ₹800 to ₹600; Provision for Legal Claim rose from ₹12,000 to ₹16,200). Prepare Revaluation A/c and Partners' Capital Accounts.",
      answer: "Revaluation Loss = Bad debts ₹4,500 + Prov ₹3,000 + Patents ₹5,000 + Stock ₹20,000 + Liability ₹3,500 = ₹36,000. Adjusted Capitals: X = ₹1,46,000, Y = ₹2,92,000; Z's Capital = 1/4 × 4,38,000 = ₹1,09,500."
    },
    {
      text: "Lacchoo Ltd. invited applications for 1,20,000 equity shares of ₹10 each at ₹4 premium (₹6 Application incl. ₹2 premium, ₹5 Allotment incl. ₹1 premium, ₹3 First & Final Call). Applications received for 2,70,000 shares; 10,000 rejected and remaining allotted pro-rata. Mr. Parivesh allotted 1,200 shares failed to pay call money; his shares were forfeited and reissued at ₹10 per share fully paid-up. Pass Journal Entries in the books of Lacchoo Ltd.\nOR\nNeha Tech Ltd. issued 1,00,000 equity shares of ₹10 each at ₹100 issue price (₹10 face value on application, ₹90 premium on allotment). Applications received for 1,50,000 shares: 10,000 rejected, 10,000 allotted in full, remaining pro-rata. A shareholder allotted 18,000 shares in pro-rata category failed to pay allotment and shares were forfeited; 5,000 shares reissued at ₹30 fully paid. Prepare Cash Book and pass forfeiture/reissue entries.",
      answer: "Excess application money adjusted on allotment = ₹8,40,000; Call in arrears on 1,200 shares = ₹3,600; Forfeited amount = ₹8,400 transferred to Capital Reserve on reissue at par."
    }
  ],
  partB_1M: [
    {
      text: "Opening & Closing balances (2025 -> 2026): WIP ₹1,00,000 -> ₹90,000; Finished Goods ₹80,000 -> ₹1,10,000; Stock-in-Trade ₹90,000 -> ₹80,000; Raw Material ₹10,000 -> ₹20,000. If purchases of raw materials = ₹1,60,000 and purchases of stock-in-trade = ₹2,00,000, Cost of Materials Consumed is:",
      options: ["(A) ₹1,90,000", "(B) ₹3,40,000", "(C) ₹1,50,000", "(D) ₹3,50,000"],
      answer: "(C) ₹1,50,000 (Opening RM ₹10,000 + Purchases ₹1,60,000 - Closing RM ₹20,000 = ₹1,50,000)"
    },
    {
      text: "Assertion (A): Current Ratio can never be less than Liquid Ratio.\nReason (R): Current Assets include all liquid assets plus inventories and prepaid expenses.",
      options: ["(A) Both A and R are true and R is the correct explanation of A", "(B) Both A and R are true but R is not the correct explanation of A", "(C) A is true but R is false", "(D) A is false but R is true"],
      answer: "(A) Both A and R are true and R is the correct explanation of A"
    },
    {
      text: "Vivek Consultancy Pvt. Ltd. purchased furniture for ₹20,00,000 paying 60% by issue of equity shares of ₹10 each and balance by cheque. This transaction results in:",
      options: ["(A) Cash used in Investing ₹20,00,000 & Financing inflow ₹12,00,000", "(B) Cash used in Investing Activities ₹8,00,000", "(C) Cash used in Investing Activities ₹20,00,000", "(D) Cash generated from Financing Activities ₹12,00,000"],
      answer: "(B) Cash used in Investing Activities ₹8,00,000 (Only 40% cheque payment is cash outflow; issue of shares for asset is non-cash)"
    },
    {
      text: "Which of the following is NOT a cash flow from Investing Activities?",
      options: ["(A) Sale of 2,500 shares held as non-current investment", "(B) Purchase of equipment for ₹50,000 cash", "(C) Purchase of marketable securities for ₹25,000 cash", "(D) Sale of land for ₹2,80,000 cash"],
      answer: "(C) Purchase of marketable securities for ₹25,000 cash (Marketable securities form part of Cash & Cash Equivalents)"
    },
    {
      text: "Dividend paid by a non-financial manufacturing company is always classified under:",
      options: ["(A) Operating Activities", "(B) Investing Activities", "(C) Financing Activities", "(D) Cash & Cash Equivalents"],
      answer: "(C) Financing Activities"
    }
  ],
  partB_3M: [
    {
      text: "Prepare a Comparative Statement of Profit & Loss of Uttu Machineries Ltd. for the years ended 31st March 2025 and 2026:\nRevenue from Operations: 2025 ₹20,00,000 | 2026 ₹40,00,000\nCost of Materials Consumed: 2025 ₹4,00,000 | 2026 ₹2,00,000\nEmployee Benefit Expenses (Wages): 2025 ₹4,00,000 | 2026 ₹6,00,000\nFinance Cost (Interest paid): 2025 ₹1,00,000 | 2026 ₹1,00,000\nTax Rate: 50% in both years.\nOR\nPrepare a Common Size Statement of Profit & Loss for the year ended 31st March 2026: Revenue from Operations ₹6,00,000; Cost of Revenue from Operations ₹4,00,000; Other Income ₹30,000; Indirect Expenses 25% of Gross Profit; Income Tax 30%.",
      answer: "2025 PBT = ₹11,00,000, PAT = ₹5,50,000; 2026 PBT = ₹31,00,000, PAT = ₹15,50,000 (Absolute increase in PAT = ₹10,00,000 or +181.82%)."
    },
    {
      text: "Under which Major Head and Sub-head of the Balance Sheet / Statement of Profit & Loss (Schedule III, Companies Act 2013) are the following shown?\n(i) Provision for Warranty Claims (payable within 12 months)\n(ii) Interest Accrued and Due on Debentures\n(iii) Loose Tools and Stores & Spares",
      answer: "(i) Current Liabilities -> Short-Term Provisions; (ii) Current Liabilities -> Other Current Liabilities; (iii) Current Assets -> Inventories."
    }
  ],
  partB_4M: [
    {
      text: "Quick Ratio of Alpha Traders is 1.2:1 (Operating Cycle = 8 months). State with reason whether each transaction will increase, decrease or not change Quick Ratio:\n(i) Bills Receivable of ₹40,000 dishonoured and written off as bad debts.\n(ii) Stock worth ₹25,000 destroyed by fire; insurance claim admitted ₹18,000 receivable within 6 months.\n(iii) Furniture (book value ₹60,000) sold for ₹52,000 receivable in 11th month from date of sale.\n(iv) 12% Debentures of ₹2,00,000 issued at 10% premium to machinery supplier costing ₹3,00,000 and balance paid by cheque.\nOR\nFrom the following data calculate (i) Current Ratio and (ii) Inventory Turnover Ratio: Revenue from Operations ₹5,00,000; Opening Inventory ₹7,000; Closing Inventory ₹4,000 more than Opening Inventory; Net Purchases 70% of Revenue; Carriage Inwards ₹40,000; Wages ₹10,000; Liquid Assets ₹75,000; Prepaid Expenses ₹2,000; Current Liabilities ₹60,000.",
      answer: "(i) Decrease (Quick assets fall by ₹40,000, CL unchanged); (ii) Increase (Quick assets rise by ₹18,000 claim); (iii) Increase (Receivable within 12 months increases Quick Assets by ₹52,000); (iv) Decrease (Bank balance falls by ₹80,000). [OR: CA = 75,000 + 11,000 + 2,000 = ₹88,000 -> CR = 1.47:1; COGS = ₹3,96,000, Avg Inv = ₹9,000 -> ITR = 44 times]"
    }
  ],
  partB_6M: [
    {
      text: "From the following Balance Sheet of Krishang Ltd. as at 31st March 2026, calculate Cash Flow from Operating Activities and Investing Activities (AS-3 Indirect Method):\nEquity & Liabilities (2025 -> 2026): Share Capital ₹5,50,000 -> ₹6,00,000; Surplus (P&L) ₹1,00,000 -> ₹1,50,000; 10% Debentures ₹85,000 -> ₹1,20,000; Trade Payables ₹1,02,000 -> ₹89,500; Provision for Tax ₹38,500 -> ₹25,000.\nAssets (2025 -> 2026): Machinery ₹5,00,000 -> ₹6,35,000; Accumulated Depreciation ₹(75,000) -> ₹(1,00,000); Goodwill ₹56,000 -> ₹20,000; Current Investments ₹75,000 -> ₹1,20,000; Trade Receivables ₹1,32,000 -> ₹1,52,500; Cash & Bank ₹1,87,500 -> ₹1,57,000.\nAdditional Information:\n(i) Machinery costing ₹12,000 (accumulated depreciation ₹8,000) was sold for ₹3,000.\n(ii) New 10% Debentures were issued on 1st October 2025.\n(iii) Land purchased on 1st May 2025 for ₹2,00,000 as investment was sold on 31st January 2026 for ₹2,20,000.",
      answer: "NPBT = 50,000 + 25,000 (Tax) - 20,000 (Gain on Land) = ₹55,000; Non-cash/Non-op = +33,000 (Dep) + 36,000 (GW) + 1,000 (Loss on Mach) + 10,250 (Deb Int) = ₹80,250; Op Profit before WC = ₹1,35,250; WC changes = -33,000; Tax paid = -38,500 -> Cash from Operating = ₹63,750. Investing: Purchase of Mach ₹(1,47,000) + Sale of Mach ₹3,000 - Purchase of Land ₹(2,00,000) + Sale of Land ₹2,20,000 -> Cash used in Investing = ₹(1,24,000)."
    }
  ]
};
