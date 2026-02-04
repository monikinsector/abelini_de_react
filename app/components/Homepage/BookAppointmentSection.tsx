import React from 'react';
import { Image } from '@shopify/hydrogen';
import { Link } from 'react-router';
import { bookAppointmentText } from './Data/homepage.data';

const BookAppointmentSection = () => {

  return (
    <section>
      <div className="container-fluid px-4 lg:px-10 my-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-bg-secondary">

          <div className="lg:col-span-7 col-span-1">
            <Image
              src="/assets/images/gate-view.webp"
              alt="Visit Showroom"
              className="
                w-full 
                h-[400px] object-cover 
                lg:h-full
              "
            />
          </div>

          <div className="lg:col-span-5 col-span-1 flex flex-col justify-center lg:px-6 px-4">

              <h3 className="lg:text-h3 text-h3-m lg:leading-h3 leading-h3-m font-bold text-primary my-4 tracking-wider flex justify-left">
                {bookAppointmentText.textStepIntoLuxury}
              </h3>

              <p className="text-p-13 font-light text-primary mb-4 tracking-wider">
                {bookAppointmentText.textStepIntoLuxuryParagraph}
              </p>

              <Link to="/book-appointment" className="mb-4 btn-transparent lg:w-fit w-full flex justify-center">
                {bookAppointmentText.textBookAppointmentNow}
              </Link>

          </div>

        </div>
      </div>
    </section>
  )
}

export default BookAppointmentSection;
