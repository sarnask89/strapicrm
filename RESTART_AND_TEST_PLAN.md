# Restart Services and Testing Plan

## Services to Restart

### 1. Strapi Backend (Port 1337)
```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
pkill -f 'strapi develop' || true
sleep 2
lsof -ti:1337 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
nohup npm run develop > /tmp/strapi-crm.log 2>&1 &
```

### 2. Next.js Frontend (Port 3000)
```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm/snms-frontend/snms-cmr
pkill -f 'vite\|next' || true
sleep 2
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
nohup npm run dev > /tmp/strapi-frontend.log 2>&1 &
```

## Testing Checklist

### Frontend Pages to Test

#### 1. Dashboard (/pl)
- [ ] Page loads
- [ ] Stat cards display correctly
- [ ] Links to customers/devices/subscriptions/invoices/tickets work
- [ ] Quick action links work
- [ ] Locale prefix in URLs

#### 2. Customers (/pl/customers)
- [ ] List page loads
- [ ] Customer table displays
- [ ] "New Customer" link works (with locale prefix)
- [ ] Customer detail links work
- [ ] Edit links work
- [ ] Pagination works

#### 3. Customers New (/pl/customers/new)
- [ ] Form displays
- [ ] All fields visible
- [ ] Form submission works
- [ ] Validation works
- [ ] Redirect after creation

#### 4. Devices (/pl/devices)
- [ ] List page loads
- [ ] Device table displays
- [ ] Customer column visible (if applicable)
- [ ] "New Device" link works (with locale prefix)
- [ ] View/Edit links work
- [ ] Locale prefix in all links

#### 5. Devices New (/pl/devices/new)
- [ ] Page loads (not 404)
- [ ] Form displays
- [ ] All fields visible
- [ ] Form submission works

#### 6. Subscriptions (/pl/subscriptions)
- [ ] List page loads
- [ ] Subscription table displays
- [ ] "New Subscription" link works (with locale prefix)
- [ ] View links work
- [ ] Locale prefix in all links

#### 7. Subscriptions New (/pl/subscriptions/new)
- [ ] Page loads
- [ ] Form displays
- [ ] All fields visible
- [ ] Form submission works

#### 8. Invoices (/pl/invoices)
- [ ] List page loads
- [ ] Invoice table displays
- [ ] "New Invoice" link works (with locale prefix)
- [ ] View links work
- [ ] Locale prefix in all links

#### 9. Invoices New (/pl/invoices/new)
- [ ] Page loads (not 404)
- [ ] Form displays
- [ ] All fields visible
- [ ] Form submission works

#### 10. Tickets (/pl/tickets)
- [ ] List page loads
- [ ] Ticket table displays
- [ ] "New Ticket" link works (with locale prefix)
- [ ] View links work
- [ ] Customer names display correctly (not "undefined")
- [ ] Locale prefix in all links

#### 11. Tickets New (/pl/tickets/new)
- [ ] Page loads
- [ ] Form displays
- [ ] Customer dropdown works
- [ ] Customer names display correctly
- [ ] Form submission works

#### 12. MikroTik (/pl/mikrotik)
- [ ] Page loads
- [ ] Device list displays
- [ ] Actions work

## Common Issues to Check

### Locale Prefix Issues
- All internal links should include `/${locale}/` prefix
- No 404 errors due to missing locale prefix
- Navigation between pages works correctly

### API Errors
- Check browser console for API errors
- Verify API endpoints return data correctly
- Check for CORS issues
- Verify error handling displays properly

### Data Display Issues
- Customer names display correctly (not "undefined")
- Tables display all columns
- Pagination works
- Loading states work
- Error states display properly

## Debugging Steps

1. Check browser console for errors
2. Check network tab for failed requests
3. Verify API endpoints respond correctly:
   ```bash
   curl http://10.0.222.219:1337/api/customers
   curl http://10.0.222.219:1337/api/devices
   curl http://10.0.222.219:1337/api/invoices
   ```
4. Check service logs:
   - Backend: `tail -f /tmp/strapi-crm.log`
   - Frontend: `tail -f /tmp/strapi-frontend.log`
5. Verify services are running:
   ```bash
   curl http://10.0.222.219:1337/_health
   curl http://10.0.222.219:3000
   ```

## Comparison to LMS

(To be filled after reviewing LMS functionality)








