import React, { useState ,useMemo } from "react";
import "./App.css";

/*export default function HirePurchaseCalculator() {
  const [retailPrice, setRetailPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [wholesaleInterestRate, setWholesaleInterestRate] = useState("");
  const [months, setMonths] = useState("");

  const calculatePlan = () => {
    if (!retailPrice || !wholesalePrice || !interestRate || !months || !wholesaleInterestRate) {
      return null;
    }

    const retail = parseFloat(retailPrice);
    const wholesale = parseFloat(wholesalePrice);

    // Interest for customer (based on retail price)
    const customerInterest = (retail * parseFloat(interestRate)) / 100;
    const totalPayable = retail + customerInterest;

    // Interest for company (based on wholesale price)
    const companyInterest = (wholesale * parseFloat(wholesaleInterestRate)) / 100;

    const deposit = totalPayable / months;
    const monthlyDeposit =
      months === 1 ? 0 : (totalPayable - deposit) / (months - 1);

    return {
      initialDeposit: deposit.toFixed(2),
      monthlyDeposit: monthlyDeposit.toFixed(2),
      totalPayable: totalPayable.toFixed(2),
      companyInterest: companyInterest.toFixed(2),
    };
  };

  const plan = calculatePlan();

  return (
    <div className="calculator-container">
      <h2 className="calculator-title">Hire Purchase Calculator</h2>

      <label className="calculator-label">Retail Price</label>
      <input
        type="number"
        value={retailPrice}
        onChange={(e) => setRetailPrice(e.target.value)}
        placeholder="Enter retail price"
        className="calculator-input"
      />

      <label className="calculator-label">Wholesale Price</label>
      <input
        type="number"
        value={wholesalePrice}
        onChange={(e) => setWholesalePrice(e.target.value)}
        placeholder="Enter wholesale price"
        className="calculator-input"
      />

      <label className="calculator-label">Customer Interest Rate (%)</label>
      <input
        type="number"
        value={interestRate}
        onChange={(e) => setInterestRate(e.target.value)}
        placeholder="e.g. 5"
        className="calculator-input"
      />

      <label className="calculator-label">Company Wholesale Interest Rate (%)</label>
      <input
        type="number"
        value={wholesaleInterestRate}
        onChange={(e) => setWholesaleInterestRate(e.target.value)}
        placeholder="e.g. 3"
        className="calculator-input"
      />

      <label className="calculator-label">Turner of Months (1-5)</label>
      <input
        type="number"
        min="1"
        max="5"
        value={months}
        onChange={(e) => setMonths(parseInt(e.target.value))}
        placeholder="Enter months"
        className="calculator-input"
      />

      {plan && (
        <div className="calculator-results">
          <h3 className="calculator-subtitle">Calculation Results</h3>
          <table className="calculator-table">
            <thead>
              <tr>
                <th>Initial Deposit</th>
                <th>Monthly Deposit</th>
                <th>Total Amount Payable</th>
                <th>Company Interest (Wholesale)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{plan.initialDeposit}</td>
                <td>{plan.monthlyDeposit}</td>
                <td>{plan.totalPayable}</td>
                <td>{plan.companyInterest}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}*/



export default function HirePurchaseApp() {
  const todayLabel = 'Tuesday, August 12, 2025';

  // form state
  const [brand, setBrand] = useState('ROCH');
  const [category, setCategory] = useState('Home Appliances');
  const [wholesale, setWholesale] = useState('5150');
  const [retail, setRetail] = useState('6541');
  const [discountRate, setDiscountRate] = useState('10');
  const [processingFeeRate, setProcessingFeeRate] = useState('15');
  const [interestRate, setInterestRate] = useState('14'); // customer interest
  const [wholesaleInterestRate, setWholesaleInterestRate] = useState('27'); // company on wholesale
  const [transportIncluded, setTransportIncluded] = useState(false);
  const [transportAmt, setTransportAmt] = useState('300');
  const [monthsInput, setMonthsInput] = useState('2');

  // Initial deposit rules
  const initialDepositPercent = (category, months) => {
    if (category.toLowerCase().includes('mobile')) return 40; // Mobile Phones
    if (parseInt(months, 10) === 5) return 40; // 5 months rule
    return 30; // others
  };

  // calculations
  const parsed = useMemo(() => {
    const w = parseFloat(wholesale) || 0;
    const r = parseFloat(retail) || 0;
    const disc = parseFloat(discountRate) || 0;
    const proc = parseFloat(processingFeeRate) || 0;
    const custInt = parseFloat(interestRate) || 0;
    const whInt = parseFloat(wholesaleInterestRate) || 0;
    const trans = transportIncluded ? (parseFloat(transportAmt) || 0) : 0;

    const priceAfterDisc = r * (1 - disc / 100);
    const processingAmount = priceAfterDisc * (proc / 100);

    const companyInterestAmount = w * (whInt / 100);

    // helper to compute tenor results given base price (retail or discounted)
    function tenorResult(basePrice, months) {
      const interestAmount = basePrice * (custInt / 100);
      const totalPayable = basePrice + interestAmount + processingAmount + trans;
      const depositPercent = initialDepositPercent(category, months) / 100;
      const initialDeposit = totalPayable * depositPercent;
      const monthlyDeposit = months === 1 ? 0 : (totalPayable - initialDeposit) / (months - 1);
      const profit = totalPayable - w; // rough profit

      return {
        months,
        totalPayable: round(totalPayable),
        initialDeposit: round(initialDeposit),
        monthlyDeposit: round(monthlyDeposit),
        companyInterestAmount: round(companyInterestAmount),
        profit: round(profit),
        depositPercent: depositPercent * 100,
      };
    }

    const tenors = [1,2,3,4,5].map(m => ({
      normal: tenorResult(r, m),
      discounted: tenorResult(priceAfterDisc, m),
    }));

    return {
      w, r, priceAfterDisc: round(priceAfterDisc), processingAmount: round(processingAmount), companyInterestAmount: round(companyInterestAmount), tenors
    };
  }, [wholesale, retail, discountRate, processingFeeRate, interestRate, wholesaleInterestRate, transportIncluded, transportAmt, category]);

  function round(x){ return Number.isFinite(x) ? x.toFixed(2) : '0.00'; }

  // render
  return (
    <div className="hp-app">
      <style>{`
        :root{ --royal: royalblue; --muted:#f3f6ff; --card-shadow: 0 6px 22px rgba(65,105,225,0.12);} 
        .hp-app{font-family: Inter,Segoe UI, Roboto, system-ui; padding:24px; background: linear-gradient(180deg,#f7fbff 0%, #ffffff 100%); min-height:100vh}
        .header{display:flex; justify-content:space-between; align-items:center; margin-bottom:18px}
        .title{color:var(--royal); font-weight:700; font-size:18px}
        .subtitle{color:#333; font-size:12px}

        .layout{display:flex; gap:20px; max-width:1100px; margin:0 auto}
        .panel{background:white; border-radius:12px; padding:16px; box-shadow:var(--card-shadow); flex:1}
        .panel.small{flex:0.9}
        .panel.big{flex:1.6}

        label{display:block; font-size:12px; color:#334; margin-bottom:6px; font-weight:600}
        input[type=text], input[type=number], select{width:100%; padding:8px 10px; border-radius:8px; border:1px solid #ddd; margin-bottom:12px}
        .row{display:flex; gap:12px}
        .col{flex:1}

        .inline{display:flex; align-items:center; gap:8px}
        .checkbox{transform:scale(1.1)}

        .summary{display:flex; gap:12px; margin-top:6px}
        .stat{flex:1; background:var(--muted); padding:10px; border-radius:8px; text-align:center}
        .stat strong{display:block; color:var(--royal); font-size:16px}
        .table{width:100%; border-collapse:collapse; margin-top:8px}
        .table th{background:var(--royal); color:#fff; padding:10px; font-size:13px}
        .table td{border:1px solid #eef2ff; padding:8px; text-align:center; font-size:13px}
        .small-note{font-size:12px; color:#666}
        .rules{margin-top:12px; font-size:13px}
        .rules b{color:var(--royal)}

        .row-head{display:flex; justify-content:space-between; align-items:center}
        .brand-title{font-weight:700; color:#123}
      `}</style>

      <div className="header">
        <div>
          <div className="title">{todayLabel} — Hire Purchase Calc_April 2025</div>
          <div className="subtitle">Confidential_PH Home Base Co. Ltd</div>
        </div>
        <div className="subtitle">BRAND: <strong>{brand}</strong> · Category: <strong>{category}</strong></div>
      </div>

      <div className="layout">
        {/* left form */}
        <div className="panel small">
          <div className="row-head">
            <div className="brand-title">Product & Pricing</div>
            <div className="small-note">Enter product details to auto-calc</div>
          </div>

          <label>Brand</label>
          <input value={brand} onChange={(e)=>setBrand(e.target.value)} />

          <label>Category</label>
          <select value={category} onChange={(e)=>setCategory(e.target.value)}>
            <option>Home Appliances</option>
            <option>Small Appliances</option>
            <option>Mobile Phones</option>
            <option>Electronics</option>
            <option>Bedroom Furniture</option>
            <option>Others</option>
          </select>

          <div className="row">
            <div className="col">
              <label>Wholesale amount</label>
              <input type="number" value={wholesale} onChange={(e)=>setWholesale(e.target.value)} />
            </div>
            <div className="col">
              <label>Retail Price</label>
              <input type="number" value={retail} onChange={(e)=>setRetail(e.target.value)} />
            </div>
          </div>

          <div className="row">
            <div className="col">
              <label>Discount Rate (%)</label>
              <input type="number" value={discountRate} onChange={(e)=>setDiscountRate(e.target.value)} />
            </div>
            <div className="col">
              <label>Processing Fee (%)</label>
              <input type="number" value={processingFeeRate} onChange={(e)=>setProcessingFeeRate(e.target.value)} />
            </div>
          </div>

          <label>Customer Interest Rate (%)</label>
          <input type="number" value={interestRate} onChange={(e)=>setInterestRate(e.target.value)} />

          <label>Company Wholesale Interest Rate (%)</label>
          <input type="number" value={wholesaleInterestRate} onChange={(e)=>setWholesaleInterestRate(e.target.value)} />

          <div className="row">
            <div style={{flex:'0 0 140px'}}>
              <label>Transport?</label>
              <div className="inline"><input className="checkbox" type="checkbox" checked={transportIncluded} onChange={(e)=>setTransportIncluded(e.target.checked)} /> <span className="small-note">Add transport amount</span></div>
            </div>
            <div style={{flex:1}}>
              <label>Transport Amount</label>
              <input type="number" value={transportAmt} onChange={(e)=>setTransportAmt(e.target.value)} disabled={!transportIncluded} />
            </div>
          </div>

          <label>Turner of Months (1-5)</label>
          <input type="number" min={1} max={5} value={monthsInput} onChange={(e)=>setMonthsInput(e.target.value)} />

          <div className="summary">
            <div className="stat">
              <div className="small-note">Price after Disc</div>
              <strong>{parsed.priceAfterDisc}</strong>
            </div>
            <div className="stat">
              <div className="small-note">Processing Fee</div>
              <strong>{parsed.processingAmount}</strong>
            </div>
            <div className="stat">
              <div className="small-note">Company Interest (on wholesale)</div>
              <strong>{parsed.companyInterestAmount}</strong>
            </div>
          </div>

          <div className="rules">
            <div className="small-note"><b>Initial deposit rules</b></div>
            <div className="small-note">Mobile Phones: 40% · 5-month plans: 40% · Others: 30%</div>
          </div>
        </div>

        {/* right results */}
        <div className="panel big">
          <div className="row-head">
            <div style={{fontWeight:700, color:'#123'}}>Hire Purchase Prices</div>
            <div className="small-note">Showing normal and discounted tables for 1–5 months</div>
          </div>

          <table className="table" aria-label="hire-purchase-results">
            <thead>
              <tr>
                <th>Tenor</th>
                <th>Total Payable</th>
                <th>Initial Deposit</th>
                <th>Monthly Deposit</th>
                <th>Company Interest</th>
                <th>Profit</th>
              </tr>
            </thead>
            <tbody>
              {parsed.tenors.map((t, idx) => (
                <React.Fragment key={idx}>
                  <tr>
                    <td>{t.normal.months} Month</td>
                    <td>{t.normal.totalPayable}</td>
                    <td>{t.normal.initialDeposit}</td>
                    <td>{t.normal.monthlyDeposit}</td>
                    <td>{t.normal.companyInterestAmount}</td>
                    <td>{t.normal.profit}</td>
                  </tr>
                  <tr style={{background:'#fbfcff'}}>
                    <td>{t.discounted.months} Month (Disc)</td>
                    <td>{t.discounted.totalPayable}</td>
                    <td>{t.discounted.initialDeposit}</td>
                    <td>{t.discounted.monthlyDeposit}</td>
                    <td>{t.discounted.companyInterestAmount}</td>
                    <td>{t.discounted.profit}</td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>

          <div style={{marginTop:12, display:'flex', gap:12}}>
            <div style={{flex:1, background:'#fff9f0', padding:12, borderRadius:8}}>
              <div className="small-note">Selected tenor</div>
              <div style={{fontWeight:700, color:'var(--royal)'}}>{monthsInput} month(s)</div>
            </div>
            <div style={{flex:2, background:'#f6fbff', padding:12, borderRadius:8}}>
              <div className="small-note">Notes</div>
              <div className="small-note">• All totals include processing fee and transport (if enabled). </div>
              <div className="small-note">• Profit shown is a simple TotalPayable - Wholesale (excludes other overheads).</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
