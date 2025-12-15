import { IonPage, IonTitle, IonToolbar, IonContent, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCardSubtitle, IonAvatar } from '@ionic/react';
import React, { useState, useEffect } from 'react';
import './Tab1.css';

const Tab1: React.FC = () => {
  const [dataset, setDataset] = useState<any[]>([]);
  const [imageMap, setImageMap] = useState<{ [id: number]: string }>({});
  const dataURL = "https://dev-my-sql-test-site.pantheonsite.io/wp-json/wp/v2/employee";
  const mediaURL = "https://dev-my-sql-test-site.pantheonsite.io/wp-json/wp/v2/media";

  useEffect(() => {
    fetch(dataURL)
      .then(response => response.json())
      .then(async data => {
        setDataset(data);
        // Collect unique image IDs
        const imageIds = Array.from(new Set(
          data.map((item: any) => item.acf?.employee_image).filter((id: any) => typeof id === 'number')
        ));
        if (imageIds.length > 0) {
          // Fetch all images in one request
          const params = imageIds.map(id => `include[]=${id}`).join('&');
          const url = `${mediaURL}?${params}`;
          const mediaResp = await fetch(url);
          const mediaData = await mediaResp.json();
          // Map image ID to source_url
          const map: { [id: number]: string } = {};
          mediaData.forEach((img: any) => {
            map[img.id] = img.source_url;
          });
          setImageMap(map);
        }
      })
      .catch(error => console.error('Error fetching data:', error));
  }, []);

  return (
    <IonPage><IonToolbar>
          <IonTitle><h1>Our Team</h1></IonTitle>
        </IonToolbar>
      <IonContent>
        {dataset.map((item, index) => (
          <IonCard key={index}>
            <IonCardHeader>
              <IonAvatar>
                <img
                  alt={item.acf?.employee_name || 'Employee Avatar'}
                  src={
                    (item.acf?.employee_image && imageMap[item.acf.employee_image])
                      ? imageMap[item.acf.employee_image]
                      : 'https://ionicframework.com/docs/img/demos/avatar.svg'
                  }
                  onError={e => { e.currentTarget.src = 'https://ionicframework.com/docs/img/demos/avatar.svg'; }}
                />
              </IonAvatar>
              <IonCardTitle>
                {item.acf?.employee_name}
              </IonCardTitle>
              <IonCardSubtitle>
                {item.acf?.employee_state}
              </IonCardSubtitle>
            </IonCardHeader>
            <IonCardContent>
              <strong>E:</strong> {item.acf?.employee_email}
            </IonCardContent>
          </IonCard>
        ))}
      </IonContent>
    </IonPage>
  );
};

export default Tab1;