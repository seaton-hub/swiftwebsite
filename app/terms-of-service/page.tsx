import type { Metadata } from "next";
import LegalPage, { LegalSection as Section } from "@/components/LegalPage";
import { ADDRESS } from "@/lib/site";

const title = "Terms of Service | Seaton Swift";
const description =
  "Seaton Swift Terms of Service: platform rules for deliveries and rides, commission structure, user responsibilities.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terms-of-service" },
  openGraph: { title, description, url: "/terms-of-service", type: "article" },
  twitter: { title, description },
};

const SECTIONS = [
  "1. Agreement to Terms",
  "2. Platform Description",
  "3. Eligibility",
  "4. Shop Responsibilities",
  "5. Rider Responsibilities",
  "6. Passenger Responsibilities",
  "7. Driver Responsibilities",
  "8. Rides",
  "9. Commission and Payment",
  "10. Rider Rewards",
  "11. Prohibited Items and Activities",
  "12. Account Suspension and Termination",
  "13. Ratings and Reviews",
  "14. Dispute Resolution",
  "15. Limitation of Liability",
  "16. Intellectual Property",
  "17. Changes to Terms",
  "18. Governing Law",
  "19. Contact",
];
// Every title here must match its <Section title> below exactly: the contents
// links are anchors built from these strings. When "7. Rider Rewards" was added
// to the body and not here, every link from section 7 on pointed at a heading
// that no longer existed. Section numbers are also quoted inside the text
// ("see Section 11"): renumber those with the titles.

export default function TermsPage() {
  // Posted with 7 days' notice (Section 17): the ride sections take effect on
  // `effective` (Richmond, 30 Dec 2026).
  const updated = "30 December 2026";
  const effective = "6 January 2027";
  return (
    <LegalPage title="Terms of Service" updated={updated} effective={effective} sections={SECTIONS}>
      <></>
          <Section title="1. Agreement to Terms">
            <p>By downloading, registering, or using the Seaton Swift platform (the Seaton Swift app, the Seaton Pro app and this website, together the &quot;App&quot;), you agree to be bound by these Terms of Service (&quot;Terms&quot;). If you do not agree, do not use the platform. These Terms constitute a legally binding agreement between you and Seaton Swift, a product of Seaton Logistics, Kumasi, Ghana.</p>
          </Section>

          <Section title="2. Platform Description">
            <p>Seaton Swift is a marketplace with two sides. In the Seaton Swift app, shops and other senders post delivery jobs and passengers book rides. In the Seaton Pro app, independent riders accept and complete deliveries, and independent drivers accept and complete rides. One person can do both.</p>
            <p>Seaton Swift facilitates the connection and provides tracking, payment, safety, and support infrastructure but is not itself a delivery or transport company. It does not own the vehicles used and does not employ riders or drivers. Each ride is provided by the driver to the passenger.</p>
            <p>Unless a section says otherwise, what these Terms say about riders&apos; accounts, commission, rewards and conduct applies to drivers too.</p>
          </Section>

          <Section title="3. Eligibility">
            <p>To create a Seaton Swift account you must be at least 18 years of age, legally able to enter into contracts under Ghanaian law, and provide accurate registration information. Accounts created with false information will be suspended. A child may ride only as Section 8 allows.</p>
          </Section>

          <Section title="4. Shop Responsibilities">
            <p>As a shop posting deliveries, you agree to:</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>Provide accurate pickup and drop-off locations</li>
              <li>Ensure packages are securely packaged before rider collection</li>
              <li>Only send items that are legal and permitted under Ghanaian law</li>
              <li>Not post deliveries for prohibited items (see Section 11)</li>
              <li>Pay the delivery fee as shown before confirmation</li>
              <li>Be available or have a representative available at the pickup point at the agreed time</li>
              <li>Not harass, abuse, or threaten riders</li>
            </ul>
          </Section>

          <Section title="5. Rider Responsibilities">
            <p>As a rider, you agree to:</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>Maintain a valid riding licence and roadworthy vehicle at all times</li>
              <li>Collect and deliver packages safely and on time</li>
              <li>Treat shops and recipients with professionalism and respect</li>
              <li>Not open, damage, or tamper with packages</li>
              <li>Only accept deliveries you intend to complete</li>
              <li>Report incidents or failed deliveries immediately through the app</li>
              <li>Not operate the platform while under the influence of alcohol or drugs</li>
              <li>Comply with all Ghanaian road traffic laws</li>
            </ul>
          </Section>

          <Section title="6. Passenger Responsibilities">
            <p>As a passenger, you agree to:</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>Set your pickup where a vehicle can stop safely, and be there when your driver arrives</li>
              <li>Check the driver, the vehicle and the number plate against the app before you get in, and not get in if they do not match</li>
              <li>Pay the fare shown in the app in full, in cash, to your driver</li>
              <li>Wear a seatbelt where the vehicle has one, and a crash helmet on an okada</li>
              <li>Not bring more people or luggage than the vehicle can carry safely, and not carry anything prohibited under Section 11</li>
              <li>Not ask your driver to break road traffic laws or to drive unsafely</li>
              <li>Treat your driver with respect and not damage the vehicle</li>
              <li>Use a profile photo of yourself or, for a business, its logo, if you add one</li>
            </ul>
          </Section>

          <Section title="7. Driver Responsibilities">
            <p>As a driver, you agree to:</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>Hold a valid driving licence for your vehicle, and keep the commercial licence, insurance and roadworthy certificate you upload in the app valid and up to date. Your insurance must cover the passengers you carry</li>
              <li>Drive only the vehicle approved in the app, with the number plate shown to the passenger</li>
              <li>Carry only the passenger who booked, or the person named in the booking, and no more passengers than your vehicle is licensed for</li>
              <li>Follow the law on crash helmets for yourself and your passenger</li>
              <li>Obey every law and rule that applies to your vehicle, including any rules on carrying passengers on a motorbike</li>
              <li>Take the passenger to the drop-off, and to any stop added during the ride that you did not decline</li>
              <li>Charge only the fare shown in the app, never more</li>
              <li>Not ask a passenger to cancel the ride and pay you off the app (see Section 11)</li>
              <li>Use a passenger&apos;s phone number only for that ride, and not contact them after it ends</li>
            </ul>
            <p className="mt-3">Your duties as a rider in Section 5 on conduct, alcohol and drugs, and road traffic law apply to every ride. We may stop offering you rides while any of your ride papers is missing, rejected, or out of date.</p>
          </Section>

          <Section title="8. Rides">
            <p><strong className="text-ink">Booking.</strong> You book a ride in the Seaton Swift app. Before you book, the app shows the fare for the vehicle you choose. No charge is made if no driver accepts the ride. While we look for a driver you can offer more, and the higher fare is then the fare you pay.</p>
            <p><strong className="text-ink">Paying.</strong> Rides are paid in cash, to the driver, at the end of the ride. The fare can change during the ride only in the ways the app shows you: a stop you add, waiting time, or a ride that ends early at a stop. If a ride ends early at a stop, you pay for the part of the ride completed, including stops and waiting so far, and never more than the full fare.</p>
            <p><strong className="text-ink">Stops.</strong> Where the app allows, you can add stops before or during a ride. The app shows what a stop adds before you add it, and a driver may decline a stop during the ride. Waiting at a stop is free for the minutes shown in the app, and is then charged per minute up to the limit shown.</p>
            <p><strong className="text-ink">Return trips.</strong> A return trip takes you to your drop-off and back. The first half is paid in cash at the turn, and the way back costs less, as shown in the app. Waiting at the turn is free for the minutes shown and is then charged per minute up to the limit shown. After the first half, either you or the driver may cancel the way back. A driver who does not collect the first half at the turn does so at their own risk. Return trips cannot be booked for someone else.</p>
            <p><strong className="text-ink">Cancelling.</strong> You can cancel a ride free of charge until your driver taps Arrived. From then on, only our Support team can cancel a ride, so contact Support in the app. If a driver cancels after accepting, we look for another driver for the same booking at the same fare.</p>
            <p><strong className="text-ink">Booking for someone else.</strong> You can book a ride for another person. By doing so you confirm that they have agreed to it, and to us sharing their name and phone number with the driver and sending them one text message when a driver accepts. You remain responsible for the booking.</p>
            <p><strong className="text-ink">Children.</strong> A parent or guardian may book a ride for a child aged 13 or over to ride alone. By doing so they confirm the child may ride alone, and they remain responsible for the child and for the booking. A child under 13 must ride with an adult, and a driver may refuse to carry a child under 13 who is alone.</p>
            <p><strong className="text-ink">Okada rides.</strong> We offer okada rides only where we may lawfully do so, and we may stop offering them in any area at any time.</p>
            <p><strong className="text-ink">Safety.</strong> During a ride, tap Safety to share your trip with someone you trust, alert our team, or call 112. Our team responds to every safety alert, but we are not an emergency service: if you are in danger, call 112 first.</p>
            <p><strong className="text-ink">Lost items.</strong> If you leave something in a vehicle, contact Support and we will try to put you in touch with the driver. We are not responsible for items left in a vehicle.</p>
          </Section>

          <Section title="9. Commission and Payment">
            <p><strong className="text-ink">Shop fees:</strong> Delivery fees are calculated dynamically from the distance travelled, the service selected, and prevailing conditions including demand, pricing zone, time of day and weather. Seaton Swift may vary these rates at any time. The price for a delivery is always displayed and must be accepted before that delivery is confirmed. For a Swift delivery the accepted price is fixed. For a Carry or Move delivery, a travel fee may be added when the nearest available driver has to travel a long way to reach the pickup; the most it can come to is shown before you confirm, and the final amount is set when a driver accepts. No charge is made if no rider accepts the delivery.</p>
            <p><strong className="text-ink">Ride fares:</strong> Ride fares are calculated in the same way, from the distance, the vehicle chosen and prevailing conditions, and are always shown before you book. Section 8 explains how a fare can change during a ride.</p>
            <p><strong className="text-ink">Rider commission:</strong> Seaton Swift deducts a platform commission of 10% on Swift deliveries, 12% on Carry and Move deliveries, and 10% on rides. Riders and drivers retain 88–90% of each completed delivery or ride. On a return trip, commission is due on each half completed, including waiting time. There are no sign-up fees or subscription charges for riders or drivers.</p>
            <p><strong className="text-ink">How riders are paid:</strong> Riders collect the delivery fee at drop-off, in cash or Mobile Money, and keep it. Drivers collect the ride fare in cash and keep it. Seaton Swift does not hold or pay out rider or driver earnings. The commission on the week&apos;s deliveries and rides is paid to Seaton Swift each Monday by Mobile Money from the app. A rider whose commission for a past week is still unpaid after the Monday deadline is suspended from taking deliveries and rides until it is paid, and can still sign in to pay it.</p>
          </Section>

          <Section title="10. Rider Rewards">
            <p><strong className="text-ink">What a reward is.</strong> A reward is credit against commission a rider owes Seaton Swift. It is not money, not a wallet, and not stored value. It cannot be withdrawn, transferred, sent to another person, or exchanged for cash under any circumstances. Its only effect is to reduce a commission bill.</p>
            <p><strong className="text-ink">Referrals.</strong> Every rider is issued a referral code. A rider who signs up using that code earns the referring rider a reward once all of the following are true: the new rider&apos;s account has been approved, they have completed the number of qualifying deliveries published in the app, and the commission on those deliveries has been paid. A delivery that ended in a dispute does not count toward that total. All three must be true within 90 days of the new rider creating their account. If they are not, the referral lapses and no reward is paid for it. While a referral is open, the referring rider can see in the app the new rider&apos;s first name, how many qualifying deliveries they have completed, whether the referral is waiting on a commission payment, and how many days are left. There is no limit on how many riders one person may refer. A code is accepted only while the rider it belongs to is still delivering. Where a rider has not completed a delivery for the period published in the app, their code is refused at the point of signup rather than recorded, and the person signing up is told so and may complete their registration without it.</p>
            <p><strong className="text-ink">Joining rewards.</strong> Seaton Swift may from time to time offer a one-off joining reward to new riders, on the same qualifying conditions. Any such offer is a campaign: it applies only to the services stated at the time, may be closed at any time, and is limited to one per person. A rider who has previously held an account is not eligible for a joining reward, whether or not that earlier account was deleted. This is enforced using the one-way hash described in section 5 of our Privacy Policy and never prevents anyone from registering.</p>
            <p><strong className="text-ink">Holding period.</strong> A reward is held before it becomes usable, so that any concern can be reviewed while nothing has been spent. Riders are told a reward may take up to 48 hours to become usable.</p>
            <p><strong className="text-ink">Expiry.</strong> Every reward expires. The expiry date is shown in the app against each reward. An expired reward is removed and has no value. Rewards are applied automatically against commission before it falls due each week, and a rider may also apply them at any time from the app.</p>
            <p><strong className="text-ink">Withdrawal of a reward.</strong> Seaton Swift may cancel any reward that has not yet been applied where it was granted in error or where the activity it was based on was not genuine. Where that happens the rider is sent an explanation. A reward that has already been applied to a commission bill is not reversed.</p>
            <p><strong className="text-ink">Abuse.</strong> Creating additional accounts, registering people who do not intend to work, arranging deliveries or rides that are not genuine, or any other attempt to obtain rewards that were not earned is a breach of these Terms and is dealt with under Section 12. Rewards have no cash value and no claim arises from a reward that is cancelled, expires, or is never earned.</p>
            <p><strong className="text-ink">Changes.</strong> Reward amounts, qualifying conditions and expiry periods are published in the app and may be changed at any time. Terms are fixed at the point a referral is recorded, so a change never alters a reward already being worked toward.</p>
          </Section>

          <Section title="11. Prohibited Items and Activities">
            <p>The following are strictly prohibited on Seaton Swift:</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>Illegal drugs, narcotics, or controlled substances</li>
              <li>Firearms, ammunition, or weapons</li>
              <li>Counterfeit goods</li>
              <li>Hazardous materials, flammable liquids, or explosives</li>
              <li>Live animals</li>
              <li>Human remains or body parts</li>
              <li>Any item prohibited under Ghanaian law</li>
              <li>Using the platform to conduct fraud or money laundering</li>
              <li>Creating multiple accounts to abuse promotional offers</li>
              <li>Going off-trip: asking for, or agreeing to, a ride or delivery being cancelled or ended in the app and paid for off it</li>
              <li>Booking rides that are not genuine, or booking a ride for someone without their agreement</li>
              <li>Uploading a profile photo or logo that is offensive, sexual, violent, or misleading, or that shows someone else without their consent</li>
            </ul>
            <p className="mt-3">Violation of this section will result in immediate account suspension and may be reported to law enforcement. We may remove a profile photo or logo that breaks this section at any time, and you can add another.</p>
          </Section>

          <Section title="12. Account Suspension and Termination">
            <p>Seaton Swift may suspend or permanently ban any account that violates these Terms, receives a pattern of negative ratings or complaints, engages in fraudulent activity, or is involved in criminal conduct. Suspended users may appeal by contacting support@seatonlogistics.com within 7 days of suspension.</p>
            <p>After a report, a safety alert, or a breach of these Terms on a ride, we may also block a passenger from booking rides, or warn a driver, pause their rides, or block them from rides, while the rest of the account carries on.</p>
            <p>You may delete your account at any time from within the app settings. Outstanding balances or pending deliveries and rides must be resolved before deletion is finalised.</p>
            <p>A rider account with no verification documents uploaded within 4 days of registration is closed automatically. If you allow notifications, we remind you on day 1 and day 3. You can register again at any time.</p>
          </Section>

          <Section title="13. Ratings and Reviews">
            <p>Shops and riders rate each other after each delivery, and passengers and drivers rate each other after each ride. An account&apos;s rating is the average of the last 100 ratings it has received. Accounts with consistently low ratings (below 3.5 stars) may be suspended, or paused from rides, pending review. Manipulating ratings through fake reviews or coercing users is prohibited.</p>
          </Section>

          <Section title="14. Dispute Resolution">
            <p>In the event of a dispute between a shop and a rider, or between a passenger and a driver, both parties should first attempt resolution through the in-app support chat or Report a problem. If unresolved within 48 hours, Seaton Swift&apos;s support team will review the delivery or ride record, GPS data, and communications and issue a binding determination within 5 business days.</p>
            <p>Seaton Swift&apos;s decisions on disputes are final within the platform. Either party may seek legal remedy under Ghanaian law independently of the platform process.</p>
          </Section>

          <Section title="15. Limitation of Liability">
            <p>Seaton Swift is a marketplace and not a common carrier or a transport operator. We are not liable for loss, damage, or delay of packages during delivery, or for the acts or omissions of riders, drivers, passengers, or shops. Seaton Swift does not insure passengers or their belongings; drivers must hold insurance that covers their passengers (Section 7). Maximum platform liability for any single incident shall not exceed the delivery fee or ride fare paid for that specific delivery or ride.</p>
            <p>We are not liable for indirect, incidental, or consequential damages arising from use of the platform, including but not limited to loss of business revenue, loss of data, or reputational damage.</p>
            <p>Nothing in these Terms limits any liability that cannot be limited under Ghanaian law.</p>
          </Section>

          <Section title="16. Intellectual Property">
            <p>All platform content, trademarks, logos, and software are the property of Seaton Swift / Seaton Logistics. You may not reproduce, distribute, or create derivative works from platform content without prior written permission.</p>
          </Section>

          <Section title="17. Changes to Terms">
            <p>We may update these Terms at any time. We will notify active users via the app or email at least 7 days before material changes take effect. Continued use of the platform after the effective date constitutes acceptance of the updated Terms.</p>
          </Section>

          <Section title="18. Governing Law">
            <p>These Terms are governed by and construed in accordance with the laws of the Republic of Ghana. Any disputes arising from these Terms shall be subject to the exclusive jurisdiction of the courts of Ghana.</p>
          </Section>

          <Section title="19. Contact">
            <p>
              Seaton Swift, a product of Seaton Logistics<br />
              {ADDRESS.area}, {ADDRESS.city}, {ADDRESS.region}, {ADDRESS.country}<br />
              {ADDRESS.landmark}<br />
              Digital address: {ADDRESS.digital}<br />
              Email: <a href="mailto:support@seatonlogistics.com" className="text-brand-text hover:underline">support@seatonlogistics.com</a>
            </p>
          </Section>
    </LegalPage>
  );
}
